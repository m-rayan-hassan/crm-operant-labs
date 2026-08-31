import { db } from '../db/db.js';
import { contacts, companies } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export const getContacts = async (req, res) => {
  try {
    const allContacts = await db.query.contacts.findMany({
      with: { company: true },
      orderBy: (contacts, { desc }) => [desc(contacts.createdAt)]
    });
    res.json(allContacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

export const createContact = async (req, res) => {
  try {
    const { name, companyId, authority, relationship, lastContact, nextFollowUp } = req.body;
    
    if (!name) return res.status(400).json({ error: 'Contact name is required' });
    
    const newContact = await db.insert(contacts).values({
      name, companyId, authority, relationship, 
      lastContact: lastContact ? new Date(lastContact) : null, 
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : null
    }).returning();
    
    res.status(201).json(newContact[0]);
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
};

export const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, companyId, authority, relationship, lastContact, nextFollowUp } = req.body;
    
    const updatedContact = await db.update(contacts).set({
      name, companyId, authority, relationship, 
      lastContact: lastContact ? new Date(lastContact) : null, 
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : null,
      updatedAt: new Date()
    }).where(eq(contacts.id, id)).returning();
    
    if (!updatedContact.length) return res.status(404).json({ error: 'Contact not found' });
    res.json(updatedContact[0]);
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
};

export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedContact = await db.delete(contacts).where(eq(contacts.id, id)).returning();
    
    if (!deletedContact.length) return res.status(404).json({ error: 'Contact not found' });
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};
