import { useState, useCallback, useRef } from 'react';
import { sendChatMessage, analyzeImage, getContextHelp, getTaskAssistance } from './api';

/**
 * Hook für Chat-Funktionalität
 */
export function useKIChat(initialContext = {}) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const contextRef = useRef(initialContext);

  const updateContext = useCallback((newContext) => {
    contextRef.current = { ...contextRef.current, ...newContext };
  }, []);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const history = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await sendChatMessage(text, contextRef.current, history);

      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.message,
        suggestions: response.suggestions,
        actions: response.actions,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
      return response;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    updateContext
  };
}

/**
 * Hook für Bild-Analyse
 */
export function useImageAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const analyze = useCallback(async (imageBase64, type = "damage") => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const response = await analyzeImage(imageBase64, type);
      setResult(response);
      return response;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    analyze,
    isAnalyzing,
    result,
    error,
    reset
  };
}

/**
 * Hook für Kontext-Hilfe
 */
export function useContextHelp(pageId) {
  const [help, setHelp] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchHelp = useCallback(async (fieldId = null) => {
    setIsLoading(true);
    try {
      const response = await getContextHelp(pageId, fieldId);
      setHelp(response);
      return response;
    } catch (err) {
      console.error("fetchHelp error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [pageId]);

  return {
    help,
    isLoading,
    fetchHelp
  };
}

/**
 * Hook für Aufgaben-Assistenz
 */
export function useTaskAssistant(task) {
  const [isLoading, setIsLoading] = useState(false);
  const [assistance, setAssistance] = useState(null);

  const getAssistance = useCallback(async (requestType = "general") => {
    if (!task) return null;
    
    setIsLoading(true);
    try {
      const response = await getTaskAssistance(task, requestType);
      setAssistance(response);
      return response;
    } catch (err) {
      console.error("getAssistance error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [task]);

  return {
    assistance,
    isLoading,
    getAssistance
  };
}