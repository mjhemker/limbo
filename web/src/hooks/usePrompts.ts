import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

interface Prompt {
  id: string;
  text: string;
  category: string;
  createdAt: Timestamp;
  isDaily: boolean;
  dailyDate?: string;
}

interface PromptResponse {
  id: string;
  promptId: string;
  userId: string;
  responseType: string;
  content: {
    text?: string;
    mediaUrl?: string;
  };
  createdAt: Timestamp;
  isPublic: boolean;
}

export function useDailyPrompt() {
  return useQuery({
    queryKey: ['dailyPrompt'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];

      const promptsRef = collection(db, 'prompts');
      const q = query(
        promptsRef,
        where('isDaily', '==', true),
        where('dailyDate', '==', today)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return null;
      }

      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as Prompt;
    },
  });
}

export function useUserResponse(promptId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['userResponse', promptId, user?.uid],
    queryFn: async () => {
      if (!promptId || !user?.uid) return null;

      const responsesRef = collection(db, 'prompt_responses');
      const q = query(
        responsesRef,
        where('promptId', '==', promptId),
        where('userId', '==', user.uid)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return null;
      }

      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as PromptResponse;
    },
    enabled: !!promptId && !!user?.uid,
  });
}

export function useSubmitResponse() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ promptId, text }: { promptId: string; text: string }) => {
      if (!user) throw new Error('Not authenticated');

      const responsesRef = collection(db, 'prompt_responses');
      const docRef = await addDoc(responsesRef, {
        promptId,
        userId: user.uid,
        responseType: 'text',
        content: { text },
        isPublic: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const docSnap = await getDoc(docRef);
      return {
        id: docRef.id,
        ...docSnap.data(),
      };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userResponse', variables.promptId] });
    },
  });
}

export function useUpdateResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ responseId, promptId, text }: { responseId: string; promptId: string; text: string }) => {
      const responseRef = doc(db, 'prompt_responses', responseId);
      await updateDoc(responseRef, {
        content: { text },
        updatedAt: serverTimestamp(),
      });

      const docSnap = await getDoc(responseRef);
      return {
        id: responseId,
        promptId,
        ...docSnap.data(),
      };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['userResponse', data.promptId] });
    },
  });
}
