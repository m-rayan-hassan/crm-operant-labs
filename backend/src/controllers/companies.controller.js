import { db } from '../db/db.js';
import { companies } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export const getCompanies = async (req, res) => {
  try {
    const allCompanies = await db.select().from(companies).orderBy(companies.createdAt);
    res.json(allCompanies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await db.select().from(companies).where(eq(companies.id, id));
    
    if (!company || company.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json(company[0]);
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
};

export const createCompany = async (req, res) => {
  try {
    const { name, country, aiReadiness, relationship, priority, risk, owner } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Company name is required' });
    }
    
    const newCompany = await db.insert(companies).values({
      name,
      country,
      aiReadiness,
      relationship,
      priority,
      risk,
      owner
    }).returning();
    
    res.status(201).json(newCompany[0]);
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, country, aiReadiness, relationship, priority, risk, owner } = req.body;
    
    const updatedCompany = await db.update(companies).set({
      name,
      country,
      aiReadiness,
      relationship,
      priority,
      risk,
      owner,
      updatedAt: new Date()
    }).where(eq(companies.id, id)).returning();
    
    if (!updatedCompany || updatedCompany.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json(updatedCompany[0]);
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCompany = await db.delete(companies).where(eq(companies.id, id)).returning();
    
    if (!deletedCompany || deletedCompany.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
};
