import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { apiService } from '../services/api';

interface Prompt {
  id: string;
  text: string;
  category: string;
  is_daily: boolean;
  daily_date: string;
  created_at: string;
}

export default function HomeScreen() {
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTodaysPrompt = async () => {
    try {
      setError(null);
      const response = await apiService.getTodaysPrompt();

      if (response.success) {
        setPrompt(response.data);
      } else {
        setError(response.error || 'Failed to load today\'s prompt');
      }
    } catch (err: any) {
      console.error('Error fetching prompt:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTodaysPrompt();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTodaysPrompt();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading today's prompt...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchTodaysPrompt}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Today's Prompt</Text>
        <Text style={styles.date}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
      </View>

      {prompt && (
        <>
          <View style={styles.promptCard}>
            <Text style={styles.promptText}>{prompt.text}</Text>
          </View>

          <View style={styles.responseSection}>
            <Text style={styles.responseTitle}>Share your response</Text>
            <Text style={styles.responseSubtitle}>
              Choose how you'd like to respond
            </Text>

            <View style={styles.responseOptions}>
              <TouchableOpacity style={styles.responseButton}>
                <Text style={styles.responseButtonIcon}>✍️</Text>
                <Text style={styles.responseButtonText}>Text</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.responseButton}>
                <Text style={styles.responseButtonIcon}>📷</Text>
                <Text style={styles.responseButtonText}>Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.responseButton}>
                <Text style={styles.responseButtonIcon}>🎥</Text>
                <Text style={styles.responseButtonText}>Video</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.responseButton}>
                <Text style={styles.responseButtonIcon}>🎙️</Text>
                <Text style={styles.responseButtonText}>Audio</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.infoText}>
              Your response will be visible to your friends
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F7',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 32,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: '#8E8E93',
  },
  promptCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  promptText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#000000',
    lineHeight: 32,
    textAlign: 'center',
  },
  responseSection: {
    padding: 16,
  },
  responseTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  responseSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 16,
  },
  responseOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  responseButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  responseButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  responseButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
  },
  infoSection: {
    padding: 16,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
