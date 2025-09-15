const { getRoleScore, getIndustryScore, getCompletenessScore, calculateRuleScore } = require('../services/ruleService');

describe('Rule-Based Scoring Service', () => {
  const sampleOffer = {
    ideal_use_cases: ["B2B SaaS mid-market", "enterprise sales automation"]
  };

  describe('getRoleScore', () => {
    it('should return 20 for a decision maker role', () => {
      expect(getRoleScore('Head of Growth')).toBe(20);
      expect(getRoleScore('VP of Sales')).toBe(20);
      expect(getRoleScore('Founder')).toBe(20);
    });

    it('should return 10 for an influencer role', () => {
      expect(getRoleScore('Senior Sales Manager')).toBe(10);
      expect(getRoleScore('Product Lead')).toBe(10);
    });

    it('should return 0 for other roles', () => {
      expect(getRoleScore('Software Engineer')).toBe(0);
      expect(getRoleScore('Intern')).toBe(0);
    });
  });

  describe('getIndustryScore', () => {
    it('should return 20 for an exact ICP match', () => {
      expect(getIndustryScore('A company in B2B SaaS mid-market', sampleOffer.ideal_use_cases)).toBe(20);
    });

    it('should return 10 for an adjacent industry match', () => {
      expect(getIndustryScore('Technology and SaaS provider', sampleOffer.ideal_use_cases)).toBe(10);
    });

    it('should return 0 for a non-matching industry', () => {
      expect(getIndustryScore('Retail and E-commerce', sampleOffer.ideal_use_cases)).toBe(0);
    });
  });

  describe('getCompletenessScore', () => {
    it('should return 10 when all fields are present and not empty', () => {
      const completeLead = { name: 'A', role: 'B', company: 'C', industry: 'D', location: 'E', linkedin_bio: 'F' };
      expect(getCompletenessScore(completeLead)).toBe(10);
    });


    it('should return 0 if any field is missing', () => {
      const incompleteLead = { name: 'A', role: 'B', company: 'C', industry: 'D', location: 'E' /* linkedin_bio missing */ };
      expect(getCompletenessScore(incompleteLead)).toBe(0);
    });

    it('should return 0 if any field is an empty string', () => {
      const emptyFieldLead = { name: 'A', role: '', company: 'C', industry: 'D', location: 'E', linkedin_bio: 'F' };
      expect(getCompletenessScore(emptyFieldLead)).toBe(0);
    });
  });

  describe('calculateRuleScore (Integration)', () => {
    it('should correctly sum the scores from all rules', () => {
      const perfectLead = {
        name: 'Ava Patel',
        role: 'Head of Growth',
        company: 'FlowMetrics',
        industry: 'B2B SaaS mid-market', 
        location: 'San Francisco, CA',
        linkedin_bio: 'Leading growth strategies for SaaS companies.' 
      };
      expect(calculateRuleScore(perfectLead, sampleOffer)).toBe(50);
    });

    it('should calculate a medium score correctly', () => {
      const mediumLead = {
        name: 'Bob Smith',
        role: 'Sales Manager', 
        company: 'TechCorp',
        industry: 'General Software',
        location: '',
        linkedin_bio: 'Sales professional.'
      };
      expect(calculateRuleScore(mediumLead, sampleOffer)).toBe(20);
    });
  });
});