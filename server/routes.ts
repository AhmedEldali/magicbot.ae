import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import path from "path";
import express from "express";
import { insertMessageSchema } from "@shared/schema";
import { z } from "zod";
import { logger } from "./logger";
import { db } from "./db";
import { sql } from "drizzle-orm";

export async function registerRoutes(app: Express, writeLimiter: RequestHandler): Promise<Server> {
  // Serve video files from attached_assets with proper MIME types and caching
  app.use('/assets', express.static(path.join(process.cwd(), 'attached_assets'), {
    maxAge: '1y', // Cache static assets for 1 year
    immutable: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.mp4')) {
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Accept-Ranges', 'bytes'); // Enable range requests for video seeking
      } else if (filePath.endsWith('.webm')) {
        res.setHeader('Content-Type', 'video/webm');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Accept-Ranges', 'bytes');
      }
    }
  }));

  // Health check endpoint for monitoring and load balancers
  app.get('/healthz', async (req, res) => {
    try {
      // Check database connection
      await db.execute(sql`SELECT 1`);
      
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
      });
    } catch (error) {
      logger.error('Health check failed', { error });
      res.status(503).json({
        status: 'unhealthy',
        error: 'Database connection failed',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Basic metrics endpoint
  app.get('/metrics', (req, res) => {
    const memoryUsage = process.memoryUsage();
    res.json({
      uptime: process.uptime(),
      memory: {
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Message CRUD routes
  
  // Get all messages
  app.get('/api/messages', async (req, res, next) => {
    try {
      const messages = await storage.getAllMessages();
      res.json(messages);
    } catch (error) {
      logger.error('Error fetching messages', { error });
      next(error);
    }
  });

  // Get a specific message by ID
  app.get('/api/messages/:id', async (req, res, next) => {
    try {
      const message = await storage.getMessage(req.params.id);
      if (!message) {
        return res.status(404).json({ error: 'Message not found' });
      }
      res.json(message);
    } catch (error) {
      logger.error('Error fetching message', { error, id: req.params.id });
      next(error);
    }
  });

  // Get messages by category
  app.get('/api/messages/category/:category', async (req, res, next) => {
    try {
      const messages = await storage.getMessagesByCategory(req.params.category);
      res.json(messages);
    } catch (error) {
      logger.error('Error fetching messages by category', { error, category: req.params.category });
      next(error);
    }
  });

  // Create a new message (with rate limiting)
  app.post('/api/messages', writeLimiter, async (req, res, next) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);
      logger.info('Message created', { messageId: message.id });
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.warn('Invalid message data', { errors: error.errors });
        return res.status(400).json({ error: 'Invalid message data', details: error.errors });
      }
      logger.error('Error creating message', { error });
      next(error);
    }
  });

  // Update a message (with rate limiting)
  app.patch('/api/messages/:id', writeLimiter, async (req, res, next) => {
    try {
      const updateData = insertMessageSchema.partial().parse(req.body);
      const message = await storage.updateMessage(req.params.id, updateData);
      if (!message) {
        return res.status(404).json({ error: 'Message not found' });
      }
      logger.info('Message updated', { messageId: message.id });
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.warn('Invalid update data', { errors: error.errors });
        return res.status(400).json({ error: 'Invalid update data', details: error.errors });
      }
      logger.error('Error updating message', { error, id: req.params.id });
      next(error);
    }
  });

  // Delete a message (with rate limiting)
  app.delete('/api/messages/:id', writeLimiter, async (req, res, next) => {
    try {
      const success = await storage.deleteMessage(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Message not found' });
      }
      logger.info('Message deleted', { messageId: req.params.id });
      res.status(204).send();
    } catch (error) {
      logger.error('Error deleting message', { error, id: req.params.id });
      next(error);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
