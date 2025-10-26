/**
 * Dynamic SVG Structure Generator
 * Generates realistic molecular structure representations based on properties from Letta
 */

/**
 * Generates a protein structure SVG based on molecular properties
 */
export function generateProteinSVG(properties) {
  const { structure_type = 'alpha_beta', sequence = '', binding_sites = [] } = properties;
  
  const width = 60;
  const height = 60;
  const svgNS = "http://www.w3.org/2000/svg";
  
  let elements = [];
  
  switch (structure_type) {
    case 'alpha_helix':
      // Draw spiral helix structure
      for (let i = 0; i < 3; i++) {
        elements.push(`
          <path d="M 15 ${20 + i*10} Q 30 ${15 + i*10} 45 ${20 + i*10}" 
                stroke="#3b82f6" 
                stroke-width="4" 
                fill="none"
                stroke-linecap="round"/>
        `);
      }
      // Add binding sites as small circles
      binding_sites.slice(0, 2).forEach((site, i) => {
        elements.push(`
          <circle cx="${25 + i*10}" cy="${15 + i*15}" r="3" 
                  fill="#ef4444" 
                  stroke="white" 
                  stroke-width="1"/>
        `);
      });
      break;
      
    case 'beta_sheet':
      // Draw arrow-like beta strands
      for (let i = 0; i < 4; i++) {
        const y = 15 + i*10;
        elements.push(`
          <path d="M 10 ${y} L 40 ${y} L 45 ${y+3} L 40 ${y+6} L 10 ${y+6} Z" 
                fill="#10b981" 
                opacity="0.8"/>
        `);
      }
      break;
      
    case 'alpha_beta':
      // Mixed structure - helix on top, sheet on bottom
      elements.push(`
        <path d="M 10 15 Q 30 10 50 15" 
              stroke="#3b82f6" 
              stroke-width="5" 
              fill="none"
              stroke-linecap="round"/>
        <path d="M 10 30 Q 30 25 50 30" 
              stroke="#3b82f6" 
              stroke-width="5" 
              fill="none"
              stroke-linecap="round"/>
      `);
      // Beta sheet
      elements.push(`
        <path d="M 10 40 L 35 40 L 40 43 L 35 46 L 10 46 Z" 
              fill="#10b981" 
              opacity="0.8"/>
      `);
      break;
      
    case 'random_coil':
      // Irregular coil structure
      elements.push(`
        <path d="M 10 30 Q 20 15 30 30 Q 40 45 50 30" 
              stroke="#8b5cf6" 
              stroke-width="3" 
              fill="none"
              stroke-linecap="round"/>
      `);
      break;
  }
  
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="${svgNS}">
      <rect width="${width}" height="${height}" fill="white" rx="8" opacity="0.9"/>
      ${elements.join('')}
    </svg>
  `;
}

/**
 * Generates a drug/ligand structure SVG based on SMILES and properties
 */
export function generateDrugSVG(properties) {
  const { ring_count = 2, functional_groups = [], smiles = '' } = properties;
  
  const width = 60;
  const height = 60;
  
  let elements = [];
  
  // Draw rings based on ring_count
  const positions = [
    { cx: 25, cy: 25 },
    { cx: 35, cy: 25 },
    { cx: 30, cy: 35 }
  ];
  
  for (let i = 0; i < Math.min(ring_count, 3); i++) {
    const pos = positions[i];
    elements.push(`
      <circle cx="${pos.cx}" cy="${pos.cy}" r="10" 
              stroke="#f59e0b" 
              stroke-width="2.5" 
              fill="none"/>
    `);
    // Add nodes at ring positions
    for (let j = 0; j < 6; j++) {
      const angle = (j * 60) * Math.PI / 180;
      const nx = pos.cx + 10 * Math.cos(angle);
      const ny = pos.cy + 10 * Math.sin(angle);
      elements.push(`
        <circle cx="${nx}" cy="${ny}" r="2" fill="#f59e0b"/>
      `);
    }
  }
  
  // Add functional groups as colored dots
  const groupColors = {
    'OH': '#ef4444',
    'NH2': '#3b82f6',
    'COOH': '#10b981',
    'CH3': '#6b7280'
  };
  
  functional_groups.slice(0, 3).forEach((group, i) => {
    const color = groupColors[group] || '#8b5cf6';
    elements.push(`
      <circle cx="${45}" cy="${15 + i*15}" r="4" 
              fill="${color}" 
              stroke="white" 
              stroke-width="1.5"/>
    `);
  });
  
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="white" rx="8" opacity="0.9"/>
      ${elements.join('')}
    </svg>
  `;
}

/**
 * Generates a binding partner structure SVG
 */
export function generateBindingPartnerSVG(properties) {
  const width = 60;
  const height = 60;
  
  // Simple representation with interconnected nodes
  const elements = [];
  
  // Central node
  elements.push(`
    <circle cx="30" cy="30" r="8" fill="#8b5cf6" opacity="0.8"/>
  `);
  
  // Surrounding nodes
  const angles = [0, 90, 180, 270];
  angles.forEach(angle => {
    const rad = angle * Math.PI / 180;
    const x = 30 + 15 * Math.cos(rad);
    const y = 30 + 15 * Math.sin(rad);
    
    elements.push(`
      <line x1="30" y1="30" x2="${x}" y2="${y}" 
            stroke="#8b5cf6" 
            stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="5" 
              fill="#a78bfa" 
              stroke="white" 
              stroke-width="1"/>
    `);
  });
  
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="white" rx="8" opacity="0.9"/>
      ${elements.join('')}
    </svg>
  `;
}

/**
 * Generates a pathway structure SVG
 */
export function generatePathwaySVG(properties) {
  const width = 60;
  const height = 60;
  
  const elements = [];
  
  // Draw a flowing pathway with arrows
  elements.push(`
    <path d="M 10 20 L 30 20 L 30 30 L 50 30" 
          stroke="#ec4899" 
          stroke-width="3" 
          fill="none"
          marker-end="url(#arrowhead)"/>
    <path d="M 10 40 L 50 40" 
          stroke="#ec4899" 
          stroke-width="3" 
          fill="none"
          marker-end="url(#arrowhead)"/>
  `);
  
  // Add nodes along pathway
  [20, 35, 50].forEach((x, i) => {
    elements.push(`
      <circle cx="${x}" cy="${30 + (i % 2) * 10}" r="4" 
              fill="#ec4899" 
              stroke="white" 
              stroke-width="1.5"/>
    `);
  });
  
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="#ec4899"/>
        </marker>
      </defs>
      <rect width="${width}" height="${height}" fill="white" rx="8" opacity="0.9"/>
      ${elements.join('')}
    </svg>
  `;
}

/**
 * Main function to generate structure based on node type
 */
export function generateStructureSVG(node) {
  const { type, molecular_properties = {} } = node;
  
  switch (type) {
    case 'protein':
      return generateProteinSVG(molecular_properties);
    case 'drug':
      return generateDrugSVG(molecular_properties);
    case 'binding_partner':
      return generateBindingPartnerSVG(molecular_properties);
    case 'pathway':
      return generatePathwaySVG(molecular_properties);
    default:
      return generateProteinSVG(molecular_properties);
  }
}

/**
 * Converts SVG string to data URL for use in HTML img tags
 */
export function svgToDataURL(svgString) {
  const encoded = encodeURIComponent(svgString)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml,${encoded}`;
}

