# ProteinVizConverter Integration Guide

## 🎯 Overview

The `ProteinVizConverter` is a production-ready React component that transforms Letta AI's protein analysis output into an interactive, professional visualization. It's designed for seamless integration into Next.js/React frontends.

---

## 📦 Installation

### 1. Copy Files to Your Project

```bash
# Copy component files
cp ProteinVizConverter.jsx your-project/components/
cp ProteinVizConverter.css your-project/components/
cp -r utils/ your-project/components/utils/
cp -r types/ your-project/types/
```

### 2. Install Dependencies

```bash
npm install d3 react
# or
yarn add d3 react
```

### 3. TypeScript Setup (Optional but Recommended)

If using TypeScript, ensure `lettaSchema.ts` is in your types folder and import types as needed.

---

## 🚀 Basic Usage

### Example 1: Simple Integration

```jsx
import React, { useState, useEffect } from 'react';
import ProteinVizConverter from '@/components/ProteinVizConverter';

function ResearchDashboard() {
  const [lettaData, setLettaData] = useState(null);

  useEffect(() => {
    // Fetch Letta analysis when component mounts
    fetchLettaAnalysis();
  }, []);

  const fetchLettaAnalysis = async () => {
    try {
      const response = await fetch('/api/letta/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebookId: 'research-001',
          includeProteinData: true
        })
      });
      
      const data = await response.json();
      setLettaData(data);
    } catch (error) {
      console.error('Error fetching Letta analysis:', error);
    }
  };

  return (
    <div className="research-dashboard">
      <ProteinVizConverter lettaData={lettaData} />
    </div>
  );
}

export default ResearchDashboard;
```

### Example 2: With Node Click Handler

```jsx
import React, { useState } from 'react';
import ProteinVizConverter from '@/components/ProteinVizConverter';

function ProteinAnalysis() {
  const [lettaData, setLettaData] = useState(null);

  const handleNodeClick = (nodeData) => {
    console.log('Node clicked:', nodeData);
    // Track analytics, show additional UI, etc.
  };

  return (
    <ProteinVizConverter 
      lettaData={lettaData}
      onNodeClick={handleNodeClick}
    />
  );
}

export default ProteinAnalysis;
```

### Example 3: Dynamic Analysis Loading

```jsx
import React, { useState } from 'react';
import ProteinVizConverter from '@/components/ProteinVizConverter';

function InteractiveResearch() {
  const [lettaData, setLettaData] = useState(null);

  // This function is called when user clicks a node that doesn't have analysis yet
  const handleRequestAnalysis = async (nodeData) => {
    try {
      const response = await fetch('/api/letta/analyze-node', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodeId: nodeData.id,
          nodeType: nodeData.type,
          nodeName: nodeData.name,
          context: {
            notebookId: 'research-001',
            experimentIds: ['exp-19', 'exp-23']
          }
        })
      });

      const aiAnalysis = await response.json();
      return aiAnalysis;
    } catch (error) {
      console.error('Error fetching node analysis:', error);
      return null;
    }
  };

  return (
    <ProteinVizConverter 
      lettaData={lettaData}
      onRequestAnalysis={handleRequestAnalysis}
      width={1400}
      height={900}
    />
  );
}

export default InteractiveResearch;
```

---

## 📋 Props API

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `lettaData` | `LettaOutput \| null` | `null` | The complete output from Letta AI analysis |
| `onNodeClick` | `(node: ProteinNode) => void` | `null` | Callback when a node is clicked |
| `onRequestAnalysis` | `(node: ProteinNode) => Promise<AIAnalysis>` | `null` | Async function to fetch analysis for a node |
| `width` | `number` | `1200` | Width of the visualization canvas |
| `height` | `number` | `800` | Height of the visualization canvas |

---

## 🔌 Letta Integration Architecture

### Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  RESEARCHER'S ACTIONS                                       │
│  • Uploads research notebook                               │
│  • Runs experiments                                         │
│  • Requests protein analysis                               │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│  LETTA AI AGENT                                             │
│  1. Parse research notebook                                 │
│  2. Query BrightData (PDB, UniProt, ChEMBL, etc.)          │
│  3. Search PubMed for relevant papers                       │
│  4. Analyze protein interactions                            │
│  5. Generate insights & predictions                         │
│  6. Identify breakthrough opportunities                     │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼ (outputs JSON)
┌─────────────────────────────────────────────────────────────┐
│  BACKEND API (YOUR SERVER)                                  │
│                                                             │
│  POST /api/letta/analyze                                    │
│  • Receives Letta JSON output                              │
│  • Validates structure                                      │
│  • Returns to frontend                                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼ (sends to React)
┌─────────────────────────────────────────────────────────────┐
│  PROTEINVIZCONVERTER COMPONENT                              │
│  • Receives lettaData prop                                  │
│  • Generates dynamic molecular structures                   │
│  • Renders D3.js force-directed graph                       │
│  • Displays interactive analysis panel                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│  RESEARCHER INTERACTION                                     │
│  • Clicks protein node                                      │
│  • Views AI analysis, connections, cascade effects          │
│  • Discovers insights & patent opportunities                │
│  • Makes informed experimental decisions                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Backend API Structure

### Endpoint: `/api/letta/analyze`

**Request:**
```typescript
POST /api/letta/analyze
Content-Type: application/json

{
  "notebookId": "research-001",
  "experimentIds": ["exp-19", "exp-23"],
  "includeProteinData": true,
  "databases": ["PDB", "UniProt", "ChEMBL", "BindingDB"],
  "searchPubMed": true
}
```

**Response (Letta Output):**
```json
{
  "research_context": {
    "notebook_summary": "CML resistance study focusing on BCR-ABL mutations",
    "experiments_analyzed": 23,
    "databases_searched": ["PDB", "UniProt", "ChEMBL"],
    "papers_reviewed": 234,
    "analysis_timestamp": "2025-10-26T10:30:00Z"
  },
  "nodes": [
    {
      "id": "bcr-abl",
      "name": "BCR-ABL",
      "type": "protein",
      "molecular_properties": {
        "sequence": "MLEICLKLVG...",
        "structure_type": "alpha_beta",
        "binding_sites": ["Y177", "Y253"],
        "molecular_weight": 210000
      },
      "ai_analysis": {
        "summary": "BCR-ABL fusion protein - primary driver of CML...",
        "key_insights": [
          "Y177 site shows potential for novel drug targeting",
          "High conservation across patient samples (98%)"
        ],
        "connections": [...],
        "cascade_effects": [...],
        "evidence": [...]
      }
    }
  ],
  "connections": [
    {
      "source": "bcr-abl",
      "target": "grb2",
      "type": "binds_to",
      "strength": 0.95,
      "evidence_count": 47
    }
  ],
  "global_insights": [
    "Y177-GRB2 interaction is unexplored for drug targeting",
    "Patent landscape is clear for Y177 site therapeutics"
  ]
}
```

### Endpoint: `/api/letta/analyze-node` (On-Demand)

**Request:**
```typescript
POST /api/letta/analyze-node
Content-Type: application/json

{
  "nodeId": "grb2",
  "nodeType": "binding_partner",
  "nodeName": "GRB2",
  "context": {
    "notebookId": "research-001",
    "experimentIds": ["exp-19"]
  }
}
```

**Response:**
```json
{
  "summary": "GRB2 adapter protein connects BCR-ABL to RAS signaling...",
  "key_insights": [...],
  "connections": [...],
  "cascade_effects": [...],
  "evidence": [...],
  "recommendations": [...]
}
```

---

## 📊 Letta Output Schema Details

See `types/lettaSchema.ts` for complete TypeScript definitions. Key structures:

### `MolecularProperties`
Defines visual characteristics for dynamic structure generation:
- `sequence`: Protein amino acid sequence
- `structure_type`: `'alpha_helix' | 'beta_sheet' | 'alpha_beta' | 'random_coil'`
- `smiles`: Chemical structure notation (for drugs)
- `ring_count`: Number of rings (for drug visualization)
- `functional_groups`: Array of functional groups
- `binding_sites`: Key binding locations

### `AIAnalysis`
Complete analysis from Letta:
- `summary`: High-level overview
- `key_insights`: Breakthrough discoveries
- `connections`: Direct protein-protein interactions
- `cascade_effects`: Ripple effects through pathways
- `evidence`: Sources from papers, databases, experiments
- `recommendations`: Next experimental steps
- `patent_opportunities`: Potential IP discoveries
- `sar_analysis`: Structure-Activity Relationship insights

### `CascadeEffect`
Shows how changes ripple through the network:
- `pathway`: Array of protein names showing the cascade
- `impact_description`: What happens
- `confidence`: 0-1 confidence score
- `experimental_support`: Reference to confirming experiments

---

## 🎨 Customization

### Changing Colors

Edit `ProteinVizConverter.css`:

```css
/* Change gradient background */
.protein-viz-container {
  background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
}

/* Change panel header */
.panel-header {
  background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
}
```

### Adjusting Structure Appearance

Edit `utils/structureGenerator.js` to modify how proteins/drugs appear:

```javascript
export function generateProteinSVG(properties) {
  // Customize stroke width, colors, shapes, etc.
}
```

### Modifying Force Simulation

In `ProteinVizConverter.jsx`, adjust D3 forces:

```javascript
const simulation = d3.forceSimulation(nodes)
  .force('link', d3.forceLink(links).id(d => d.id).distance(200)) // Change distance
  .force('charge', d3.forceManyBody().strength(-500)) // Change repulsion
  .force('center', d3.forceCenter(width / 2, height / 2))
  .force('collision', d3.forceCollide().radius(60)); // Change collision radius
```

---

## 🧪 Testing

### Example Test with Mock Data

```jsx
import { render, screen } from '@testing-library/react';
import ProteinVizConverter from './ProteinVizConverter';
import mockLettaOutput from './test-data/mockLettaOutput.json';

test('renders visualization with Letta data', () => {
  render(<ProteinVizConverter lettaData={mockLettaOutput} />);
  
  expect(screen.getByText(/23 Experiments Analyzed/i)).toBeInTheDocument();
  expect(screen.getByText(/BCR-ABL/i)).toBeInTheDocument();
});
```

---

## 🐛 Troubleshooting

### Issue: Visualization doesn't appear
- **Check**: Ensure `lettaData` is not null and has `nodes` and `connections` arrays
- **Check**: Verify D3 is installed: `npm list d3`
- **Check**: Browser console for errors

### Issue: Structures don't render correctly
- **Check**: Ensure `molecular_properties` is defined for each node
- **Check**: SVG data URLs are being generated (inspect network tab)

### Issue: Analysis panel is empty
- **Check**: Ensure clicked node has `ai_analysis` object
- **Check**: If using `onRequestAnalysis`, verify it returns proper `AIAnalysis` structure

### Issue: Performance is slow with many nodes
- **Solution**: Limit initial nodes to ~50, load more on-demand
- **Solution**: Reduce simulation iterations in D3 force
- **Solution**: Implement virtualization for the analysis panel list

---

## 📚 Next Steps

1. **Set up Letta Agent** - Configure Letta to output in the required schema
2. **Create Backend Endpoints** - Implement `/api/letta/analyze` and `/api/letta/analyze-node`
3. **Integrate Component** - Add `ProteinVizConverter` to your React app
4. **Test with Real Data** - Use actual research notebooks and protein databases
5. **Iterate on Insights** - Work with researchers to refine AI analysis

---

## 💡 Best Practices

1. **Always validate Letta output** against the schema before passing to component
2. **Implement error boundaries** around the component to catch rendering issues
3. **Cache Letta responses** to avoid re-analyzing on every page load
4. **Progressive loading** - Show basic network first, load detailed analysis on-demand
5. **Mobile considerations** - Use responsive design, consider separate mobile view

---

## 🤝 Support

For issues or questions:
1. Check this integration guide
2. Review `types/lettaSchema.ts` for exact data structure
3. Inspect browser console for errors
4. Verify Letta output matches schema

---

**Version:** 1.0.0  
**Last Updated:** October 26, 2025

