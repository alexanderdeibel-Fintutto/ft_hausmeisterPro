import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, Clock, Package, Shield, FileText, Loader2, ChevronDown, ChevronUp 
} from "lucide-react";
import { useTaskAssistant } from './hooks';

export default function TaskAssistantCard({ task }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const { assistance, isLoading, getAssistance } = useTaskAssistant(task);

  const assistanceTypes = [
    { id: "estimate", label: "Zeitschätzung", icon: Clock },
    { id: "materials", label: "Material-Liste", icon: Package },
    { id: "safety", label: "Sicherheit", icon: Shield },
    { id: "documentation", label: "Dokumentation", icon: FileText },
  ];

  const handleRequest = async (type) => {
    setActiveRequest(type);
    setIsExpanded(true);
    await getAssistance(type);
  };

  return (
    <Card className="border-orange-200 bg-orange-50/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-orange-500" />
          KI-Assistent
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 mb-3">
          {assistanceTypes.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="outline"
              size="sm"
              className={`text-xs ${activeRequest === id ? "bg-orange-100 border-orange-300" : ""}`}
              onClick={() => handleRequest(id)}
              disabled={isLoading}
            >
              <Icon className="h-3 w-3 mr-1" />
              {label}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
            <span className="ml-2 text-sm text-gray-500">Analysiere...</span>
          </div>
        )}

        {assistance && !isLoading && (
          <div className="bg-white rounded-lg p-3 border">
            <p className="text-sm whitespace-pre-wrap">{assistance.message}</p>
            
            {assistance.message?.length > 300 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 text-xs"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3 mr-1" /> Weniger
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3 mr-1" /> Mehr
                  </>
                )}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}