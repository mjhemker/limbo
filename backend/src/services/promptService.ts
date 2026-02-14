import { geminiModel } from '../config/gemini';
import { supabase } from '../config/supabase';
import logger from '../config/logger';
import { PromptCategory } from '@limbo/shared';

export class PromptService {
  /**
   * Generate a new prompt using Gemini AI
   */
  async generatePrompt(category?: PromptCategory): Promise<string> {
    try {
      const categoryContext = category
        ? `in the category of ${category.replace(/_/g, ' ')}`
        : '';

      const prompt = `Generate a single thoughtful, open-ended prompt for a social connection app ${categoryContext}.
The prompt should:
- Be reflective and memory-evoking
- Encourage authentic self-expression
- Be answerable through text, photo, video, or audio
- Avoid overly personal or sensitive topics
- Be culturally inclusive
- Range from light/fun to deep/meaningful

Return only the prompt text, nothing else.`;

      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      const generatedPrompt = response.text().trim();

      logger.info('Generated prompt:', { prompt: generatedPrompt, category });

      return generatedPrompt;
    } catch (error) {
      logger.error('Error generating prompt:', error);
      throw new Error('Failed to generate prompt');
    }
  }

  /**
   * Save a generated prompt to the database
   */
  async savePrompt(
    text: string,
    category: PromptCategory,
    isDaily: boolean = false
  ) {
    try {
      const { data, error } = await supabase
        .from('prompts')
        .insert({
          text,
          category,
          is_daily: isDaily,
          daily_date: isDaily ? new Date().toISOString() : null,
          gemini_generated: true,
        })
        .select()
        .single();

      if (error) {
        logger.error('Error saving prompt:', error);
        throw error;
      }

      logger.info('Saved prompt:', { id: data.id, text });
      return data;
    } catch (error) {
      logger.error('Error in savePrompt:', error);
      throw error;
    }
  }

  /**
   * Generate and save the daily prompt
   */
  async generateDailyPrompt(): Promise<any> {
    try {
      // Check if today's prompt already exists
      const today = new Date().toISOString().split('T')[0];
      const { data: existingPrompt } = await supabase
        .from('prompts')
        .select('*')
        .eq('is_daily', true)
        .gte('daily_date', `${today}T00:00:00`)
        .lte('daily_date', `${today}T23:59:59`)
        .single();

      if (existingPrompt) {
        logger.info('Daily prompt already exists for today:', existingPrompt);
        return existingPrompt;
      }

      // Generate new daily prompt
      const promptText = await this.generatePrompt();
      const savedPrompt = await this.savePrompt(promptText, PromptCategory.RANDOM_FUN, true);

      logger.info('Generated daily prompt:', savedPrompt);
      return savedPrompt;
    } catch (error) {
      logger.error('Error generating daily prompt:', error);
      throw error;
    }
  }

  /**
   * Get today's daily prompt
   */
  async getTodaysDailyPrompt() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('is_daily', true)
        .gte('daily_date', `${today}T00:00:00`)
        .lte('daily_date', `${today}T23:59:59`)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 is "not found" error
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Error fetching daily prompt:', error);
      throw error;
    }
  }

  /**
   * Get prompts by category
   */
  async getPromptsByCategory(category: PromptCategory, limit: number = 20) {
    try {
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('category', category)
        .eq('is_daily', false)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return data;
    } catch (error) {
      logger.error('Error fetching prompts by category:', error);
      throw error;
    }
  }
}

export default new PromptService();
