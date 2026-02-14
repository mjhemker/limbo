import cron from 'node-cron';
import promptService from './promptService';
import logger from '../config/logger';
import config from '../config';

/**
 * Schedule daily prompt generation
 * Runs at the configured time every day
 */
export const scheduleDailyPrompt = () => {
  const [hour, minute] = config.dailyPrompt.scheduleTime.split(':');

  // Schedule format: minute hour * * *
  const cronExpression = `${minute} ${hour} * * *`;

  logger.info(`Scheduling daily prompt generation at ${config.dailyPrompt.scheduleTime}`);

  cron.schedule(
    cronExpression,
    async () => {
      try {
        logger.info('Running scheduled daily prompt generation...');
        const prompt = await promptService.generateDailyPrompt();
        logger.info('Daily prompt generated successfully:', prompt);

        // TODO: Send push notifications to all users about the new daily prompt
        // await notificationService.sendDailyPromptNotification(prompt);
      } catch (error) {
        logger.error('Error in scheduled daily prompt generation:', error);
      }
    },
    {
      timezone: config.dailyPrompt.timezone,
    }
  );

  // Also generate immediately on startup if today's prompt doesn't exist
  generateStartupPrompt();
};

/**
 * Generate prompt on startup if today's doesn't exist
 */
const generateStartupPrompt = async () => {
  try {
    logger.info('Checking for existing daily prompt...');
    const existingPrompt = await promptService.getTodaysDailyPrompt();

    if (!existingPrompt) {
      logger.info('No daily prompt found, generating now...');
      await promptService.generateDailyPrompt();
    } else {
      logger.info('Daily prompt already exists:', existingPrompt);
    }
  } catch (error) {
    logger.error('Error checking/generating startup prompt:', error);
  }
};
