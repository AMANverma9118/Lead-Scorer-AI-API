const getRoleScore = (role = '') => {
  const roleLower = role.toLowerCase();
  const decisionMakerKeywords = ['head', 'vp', 'vice president', 'director', 'c-level', 'ceo', 'cto', 'cfo', 'founder'];
  const influencerKeywords = ['manager', 'lead', 'senior', 'strategist'];

  if (decisionMakerKeywords.some(keyword => roleLower.includes(keyword))) {
    return 20;
  }
  if (influencerKeywords.some(keyword => roleLower.includes(keyword))) {
    return 10;
  }
  return 0;
};


const getIndustryScore = (leadIndustry = '', idealUseCases = []) => {
  const industryLower = leadIndustry.toLowerCase();

  if (idealUseCases.some(useCase => industryLower.includes(useCase.toLowerCase()))) {
    return 20;
  }
  if (idealUseCases.some(useCase => useCase.toLowerCase().split(' ').some(part => industryLower.includes(part)))) {
    return 10;
  }
  return 0;
};


const getCompletenessScore = (lead) => {
  const requiredFields = ['name', 'role', 'company', 'industry', 'location', 'linkedin_bio'];
  const isComplete = requiredFields.every(field => lead[field] && lead[field].trim() !== '');
  return isComplete ? 10 : 0;
};


const calculateRuleScore = (lead, offer) => {
  const roleScore = getRoleScore(lead.role);
  const industryScore = getIndustryScore(lead.industry, offer.ideal_use_cases);
  const completenessScore = getCompletenessScore(lead);

  
  return Math.min(roleScore + industryScore + completenessScore, 50);
};

module.exports = {
  calculateRuleScore,
  getRoleScore,
  getIndustryScore,
  getCompletenessScore,
};