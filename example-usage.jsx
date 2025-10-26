/**
 * Example Usage of ProteinVizConverter
 * 
 * This file demonstrates how to integrate the ProteinVizConverter component
 * into a Next.js or React application with full Letta integration.
 */

import React, { useState, useEffect } from 'react';
import ProteinVizConverter from './ProteinVizConverter';

// Example 1: Basic Usage with Pre-loaded Data
export function BasicExample() {
  const [lettaData, setLettaData] = useState(null);

  useEffect(() => {
    // Load example data (in production, this would come from your Letta API)
    fetch('/api/letta-output.json')
      .then(res => res.json())
      .then(data => setLettaData(data))
      .catch(err => console.error('Error loading data:', err));
  }, []);

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ProteinVizConverter lettaData={lettaData} />
    </div>
  );
}

// Example 2: Full Integration with Letta API
export function FullIntegrationExample() {
  const [lettaData, setLettaData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // Function to trigger Letta analysis
  const runLettaAnalysis = async (notebookId) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/letta/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`
        },
        body: JSON.stringify({
          notebookId: notebookId,
          includeProteinData: true,
          databases: ['PDB', 'UniProt', 'ChEMBL', 'BindingDB', 'PhosphoSitePlus'],
          searchPubMed: true,
          maxPapers: 500
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      setLettaData(data);
    } catch (err) {
      console.error('Letta analysis error:', err);
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handler for when user clicks a node
  const handleNodeClick = (nodeData) => {
    console.log('Researcher clicked on:', nodeData.name);
    // Could trigger additional UI, analytics, etc.
  };

  // Handler to fetch analysis for a specific node on-demand
  const handleRequestAnalysis = async (nodeData) => {
    try {
      const response = await fetch('/api/letta/analyze-node', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`
        },
        body: JSON.stringify({
          nodeId: nodeData.id,
          nodeType: nodeData.type,
          nodeName: nodeData.name,
          context: {
            notebookId: 'research-001',
            relatedExperiments: ['exp-19', 'exp-23']
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const aiAnalysis = await response.json();
      return aiAnalysis;
    } catch (err) {
      console.error('Error fetching node analysis:', err);
      return null;
    }
  };

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      {/* Control Panel */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        zIndex: 1000,
        background: 'white',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <button
          onClick={() => runLettaAnalysis('research-001')}
          disabled={isAnalyzing}
          style={{
            padding: '10px 20px',
            background: isAnalyzing ? '#9ca3af' : '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isAnalyzing ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          {isAnalyzing ? '🔄 Analyzing...' : '🧬 Run Letta Analysis'}
        </button>

        {error && (
          <div style={{
            marginTop: '12px',
            padding: '8px 12px',
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: '4px',
            fontSize: '13px'
          }}>
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Visualization */}
      <ProteinVizConverter
        lettaData={lettaData}
        onNodeClick={handleNodeClick}
        onRequestAnalysis={handleRequestAnalysis}
        width={1400}
        height={900}
      />
    </div>
  );
}

// Example 3: Next.js Page Integration
export default function ResearchPage() {
  const [lettaData, setLettaData] = useState(null);

  useEffect(() => {
    // Fetch initial analysis on page load
    loadInitialAnalysis();
  }, []);

  const loadInitialAnalysis = async () => {
    try {
      // In production, this would call your Letta API
      const response = await fetch('/example-letta-output.json');
      const data = await response.json();
      setLettaData(data);
    } catch (err) {
      console.error('Error loading initial analysis:', err);
    }
  };

  return (
    <main>
      <head>
        <title>Protein Network Analysis - Letta AI</title>
        <meta name="description" content="Interactive protein network visualization powered by Letta AI" />
      </head>

      <ProteinVizConverter
        lettaData={lettaData}
        width={window.innerWidth}
        height={window.innerHeight}
      />
    </main>
  );
}

// Example 4: Standalone Component with Mock Data (for testing)
export function StandaloneTestExample() {
  // Import your example data
  const exampleData = require('./example-letta-output.json');

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ProteinVizConverter
        lettaData={exampleData}
        onNodeClick={(node) => {
          alert(`Clicked: ${node.name}\nType: ${node.type}`);
        }}
      />
    </div>
  );
}

// Example 5: Integration with State Management (Redux/Zustand)
import { useStore } from './store'; // Your state management

export function StateManagementExample() {
  const lettaData = useStore(state => state.lettaAnalysis);
  const setSelectedProtein = useStore(state => state.setSelectedProtein);

  const handleNodeClick = (nodeData) => {
    // Update global state when protein is clicked
    setSelectedProtein(nodeData);
  };

  return (
    <ProteinVizConverter
      lettaData={lettaData}
      onNodeClick={handleNodeClick}
    />
  );
}

