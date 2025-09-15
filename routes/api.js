const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const { Readable } = require('stream');
const { json2csv } = require('json-2-csv');


const ruleService = require('../services/ruleService');
const aiService = require('../services/aiService');
const Offer = require('../models/Offer');
const Lead = require('../models/Lead');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });


router.post('/offer', async (req, res) => {
  try {
    const offer = await Offer.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    console.log('Offer details updated in DB:', offer);
    res.status(200).json({ message: 'Offer details saved successfully.', offer });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save offer details.' });
  }
});


router.post('/leads/upload', upload.single('leadsFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No CSV file uploaded.' });
  }

  const newLeads = [];
  const bufferStream = new Readable();
  bufferStream.push(req.file.buffer);
  bufferStream.push(null);

  bufferStream
    .pipe(csv())
    .on('data', (row) => newLeads.push(row))
    .on('end', async () => {
      try {
       
        await Lead.deleteMany({});
        
        const insertedLeads = await Lead.insertMany(newLeads);
        console.log(`${insertedLeads.length} leads saved to database.`);
        res.status(200).json({ message: `Successfully uploaded and saved ${insertedLeads.length} leads.` });
      } catch (error) {
        console.error('Error saving leads to DB:', error);
        res.status(500).json({ error: 'Failed to save leads to the database.' });
      }
    });
});


router.post('/score', async (req, res) => {
  try {
    const offerDetails = await Offer.findOne();
    if (!offerDetails) {
      return res.status(400).json({ error: 'Offer details must be set before scoring.' });
    }

    
    const leadsToScore = await Lead.find({ score: { $exists: false } });
    if (leadsToScore.length === 0) {
      return res.status(400).json({ error: 'No new leads to score.' });
    }

    console.log(`Scoring ${leadsToScore.length} leads...`);

    
    for (const lead of leadsToScore) {
      const ruleScore = ruleService.calculateRuleScore(lead, offerDetails);
      const { aiPoints, reasoning } = await aiService.getAiScore(lead, offerDetails);
      const finalScore = ruleScore + aiPoints;

      let intent;
      if (finalScore >= 75) intent = 'High';
      else if (finalScore >= 45) intent = 'Medium';
      else intent = 'Low';

      
      lead.score = finalScore;
      lead.intent = intent;
      lead.reasoning = reasoning;
      await lead.save();
    }

    console.log('Scoring complete.');
    res.status(200).json({ message: 'Scoring completed successfully.', count: leadsToScore.length });
  } catch (error) {
    console.error('An error occurred during scoring:', error);
    res.status(500).json({ error: 'An internal error occurred during the scoring process.' });
  }
});


router.get('/results', async (req, res) => {
  try {
    
    const results = await Lead.find({ score: { $exists: true } })
        .select('name role company intent score reasoning -_id');

    if (results.length === 0) {
      return res.status(404).json({ message: 'No results found. Please run the scoring process first.' });
    }
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve results.' });
  }
});


router.get('/results/export', async (req, res) => {
  try {
    const results = await Lead.find({ score: { $exists: true } })
      .select('name role company intent score reasoning -_id');

    if (results.length === 0) {
      return res.status(404).json({ message: 'No results to export.' });
    }
    const csvString = await json2csv(results.map(r => r.toObject()));
    res.header('Content-Type', 'text/csv');
    res.attachment('scored_leads.csv');
    res.send(csvString);
  } catch (err) {
    console.error('Failed to generate CSV:', err);
    res.status(500).send('Error generating CSV file.');
  }
});

module.exports = router;