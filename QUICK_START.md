# 🚀 Quick Start - 5 Minutes to Integration

## Step 1: See It Working (30 seconds)

```bash
cd /tmp/protein-viz
open demo.html  # or drag demo.html into your browser
```

Click any protein to see AI analysis!

---

## Step 2: Copy to Your Project (1 minute)

```bash
# Copy files
cp ProteinVizConverter.jsx your-project/components/
cp ProteinVizConverter.css your-project/components/
cp -r utils/ your-project/components/utils/
cp -r types/ your-project/types/

# Install dependencies
cd your-project
npm install d3 react react-dom
```

---

## Step 3: Use It (2 minutes)

```jsx
// In your React component
import ProteinVizConverter from './components/ProteinVizConverter';
import { useState, useEffect } from 'react';

export default function ResearchPage() {
  const [lettaData, setLettaData] = useState(null);

  useEffect(() => {
    // Call your Letta API
    fetch('/api/letta/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notebookId: 'research-001'
      })
    })
    .then(res => res.json())
    .then(data => setLettaData(data));
  }, []);

  return <ProteinVizConverter lettaData={lettaData} />;
}
```

---

## Step 4: Configure Your Backend (1.5 minutes)

Your backend should return JSON in this format:

```json
{
  "research_context": {
    "notebook_summary": "...",
    "experiments_analyzed": 23,
    "databases_searched": ["PDB", "UniProt"],
    "papers_reviewed": 234
  },
  "nodes": [
    {
      "id": "protein-1",
      "name": "BCR-ABL",
      "type": "protein",
      "molecular_properties": {
        "sequence": "MLEICLKLVG...",
        "structure_type": "alpha_beta"
      },
      "ai_analysis": {
        "summary": "...",
        "key_insights": ["..."],
        "connections": [...],
        "cascade_effects": [...],
        "evidence": [...]
      }
    }
  ],
  "connections": [
    {
      "source": "protein-1",
      "target": "protein-2",
      "type": "binds_to",
      "strength": 0.95
    }
  ]
}
```

**See `types/lettaSchema.ts` for complete structure!**

---

## Done! 🎉

Your researchers can now:
- ✅ Click proteins to see AI analysis
- ✅ Explore connection networks
- ✅ View cascade/ripple effects
- ✅ Access evidence sources
- ✅ Discover patent opportunities
- ✅ Get experimental recommendations

---

## Need Help?

- **Complete guide**: `INTEGRATION_GUIDE.md`
- **Overview**: `README.md`
- **Data structure**: `types/lettaSchema.ts`
- **Examples**: `example-usage.jsx`
- **Test data**: `example-letta-output.json`

---

## Advanced: On-Demand Analysis

Load analysis only when nodes are clicked:

```jsx
<ProteinVizConverter
  lettaData={initialData}
  onRequestAnalysis={async (node) => {
    const res = await fetch('/api/letta/analyze-node', {
      method: 'POST',
      body: JSON.stringify({ nodeId: node.id })
    });
    return res.json();
  }}
/>
```

---

## That's It!

**Time to build:** ~5 minutes  
**Time to breakthrough:** Priceless 🧬

