import { db } from '../db/db.js';
import { deals, companies } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export const getDeals = async (req, res) => {
  try {
    const allDeals = await db.query.deals.findMany({
      with: { company: true },
      orderBy: (deals, { desc }) => [desc(deals.createdAt)]
    });
    res.json(allDeals);
  } catch (error) {
    console.error('Error fetching deals:', error);
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
};

export const createDeal = async (req, res) => {
  try {
    const { name, companyId, service, estimatedValue, stage, owner } = req.body;
    
    if (!name) return res.status(400).json({ error: 'Deal name is required' });
    
    const newDeal = await db.insert(deals).values({
      name, companyId, service, estimatedValue: parseInt(estimatedValue) || 0, stage, owner
    }).returning();
    
    res.status(201).json(newDeal[0]);
  } catch (error) {
    console.error('Error creating deal:', error);
    res.status(500).json({ error: 'Failed to create deal' });
  }
};

export const updateDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, companyId, service, estimatedValue, stage, owner } = req.body;
    
    const updatedDeal = await db.update(deals).set({
      name, companyId, service, estimatedValue: parseInt(estimatedValue) || 0, stage, owner,
      updatedAt: new Date()
    }).where(eq(deals.id, id)).returning();
    
    if (!updatedDeal.length) return res.status(404).json({ error: 'Deal not found' });
    res.json(updatedDeal[0]);
  } catch (error) {
    console.error('Error updating deal:', error);
    res.status(500).json({ error: 'Failed to update deal' });
  }
};

export const updateDealStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { stage } = req.body;
    
    if (!stage) return res.status(400).json({ error: 'Stage is required' });

    const updatedDeal = await db.update(deals).set({
      stage,
      updatedAt: new Date()
    }).where(eq(deals.id, id)).returning();
    
    if (!updatedDeal.length) return res.status(404).json({ error: 'Deal not found' });
    res.json(updatedDeal[0]);
  } catch (error) {
    console.error('Error updating deal stage:', error);
    res.status(500).json({ error: 'Failed to update deal stage' });
  }
};

export const deleteDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedDeal = await db.delete(deals).where(eq(deals.id, id)).returning();
    
    if (!deletedDeal.length) return res.status(404).json({ error: 'Deal not found' });
    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    console.error('Error deleting deal:', error);
    res.status(500).json({ error: 'Failed to delete deal' });
  }
};
