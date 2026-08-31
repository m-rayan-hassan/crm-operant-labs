import { db } from '../db/db.js';
import { companies, deals, contacts } from '../db/schema.js';
import { eq, sql, and, ne } from 'drizzle-orm';

export const getDashboardStats = async (req, res) => {
  try {
    // 1. Active clients count
    const activeClientsResult = await db
      .select({ count: sql`count(*)` })
      .from(companies)
      .where(eq(companies.relationship, 'Active Client'));
    const activeClients = parseInt(activeClientsResult[0].count);

    // 2. All deals
    const allDeals = await db.query.deals.findMany({
      with: { company: true }
    });

    // 3. Open deals (not Contract Signed)
    const openDeals = allDeals.filter(d => d.stage !== 'Contract Signed');

    // 4. Won deals (Contract Signed)
    const wonDeals = allDeals.filter(d => d.stage === 'Contract Signed');
    const wonGTD = wonDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

    // 5. Weighted pipeline (open deals total)
    const weightedPipeline = openDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

    // 6. Win rate
    const totalDeals = allDeals.length;
    const winRate = totalDeals > 0 ? ((wonDeals.length / totalDeals) * 100).toFixed(1) : 0;

    // 7. Open pipeline (all deals total value)
    const openPipeline = allDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

    // 8. Pipeline by stage
    const STAGES = ['Lead Captured', 'Discovery', 'Qualification', 'Proposal', 'Negotiation', 'Contract Signed'];
    const pipelineByStage = STAGES.map(stage => {
      const stageDeals = allDeals.filter(d => d.stage === stage);
      return {
        stage,
        count: stageDeals.length,
        value: stageDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0)
      };
    });

    // 9. At-risk clients (companies with 'At Risk' relationship)
    const atRiskClients = await db
      .select()
      .from(companies)
      .where(eq(companies.relationship, 'At Risk'));

    // 10. Top accounts by deal value
    const companiesWithDeals = await db.query.companies.findMany({
      with: { deals: true }
    });

    const topAccounts = companiesWithDeals
      .map(comp => ({
        id: comp.id,
        name: comp.name,
        country: comp.country,
        relationship: comp.relationship,
        totalValue: comp.deals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0),
        dealCount: comp.deals.length
      }))
      .filter(c => c.totalValue > 0)
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);

    // 11. AI opportunity - total value from AI-related services
    const aiServices = ['AI Strategy', 'AI Readiness Assessment', 'AI Governance', 'AI Transformation', 'AI Agents', 'AI Due Diligence', 'Fractional CAIO'];
    const aiDeals = allDeals.filter(d => aiServices.includes(d.service));
    const aiOpportunityValue = aiDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

    // Top AI opportunity companies
    const aiOpportunityCompanies = Object.values(
      aiDeals.reduce((acc, deal) => {
        const key = deal.companyId;
        if (!acc[key]) {
          acc[key] = { name: deal.company?.name || 'Unknown', service: deal.service, value: 0 };
        }
        acc[key].value += deal.estimatedValue || 0;
        return acc;
      }, {})
    )
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    res.json({
      activeClients,
      openDealsCount: openDeals.length,
      weightedPipeline,
      wonGTD,
      winRate: parseFloat(winRate),
      openPipeline,
      pipelineByStage,
      atRiskClients,
      topAccounts,
      aiOpportunityValue,
      aiOpportunityCompanies,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};
