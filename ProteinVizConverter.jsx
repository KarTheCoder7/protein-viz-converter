/**
 * ProteinVizConverter.jsx
 * Main component that converts Letta AI output into interactive protein network visualization
 * 
 * Usage:
 *   import ProteinVizConverter from './ProteinVizConverter';
 *   <ProteinVizConverter lettaData={lettaOutput} onNodeClick={handleNodeClick} />
 */

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { generateStructureSVG, svgToDataURL } from './utils/structureGenerator';
import './ProteinVizConverter.css';

const ProteinVizConverter = ({ 
  lettaData = null, 
  onNodeClick = null,
  onRequestAnalysis = null,
  width = 1200, 
  height = 800 
}) => {
  const svgRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const simulationRef = useRef(null);

  // Render the force-directed graph
  useEffect(() => {
    if (!lettaData || !lettaData.nodes || !lettaData.connections) {
      return;
    }

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Create main group
    const g = svg.append('g');

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Prepare data for D3
    const nodes = lettaData.nodes.map(node => ({
      ...node,
      x: width / 2 + (Math.random() - 0.5) * 200,
      y: height / 2 + (Math.random() - 0.5) * 200
    }));

    const links = lettaData.connections.map(conn => ({
      source: conn.source,
      target: conn.target,
      type: conn.type,
      strength: conn.strength,
      evidence_count: conn.evidence_count
    }));

    // Create force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    simulationRef.current = simulation;

    // Draw connections
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('class', 'connection-line')
      .attr('stroke', d => getConnectionColor(d.type))
      .attr('stroke-width', d => 1 + d.strength * 3)
      .attr('stroke-opacity', 0.6);

    // Draw connection labels
    const linkLabel = g.append('g')
      .selectAll('text')
      .data(links)
      .enter().append('text')
      .attr('class', 'connection-label')
      .attr('font-size', '10px')
      .attr('fill', '#6b7280')
      .text(d => d.type.replace(/_/g, ' '));

    // Create node groups
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'node-group')
      .call(drag(simulation));

    // Add molecular structure images
    node.append('image')
      .attr('class', 'node-image')
      .attr('xlink:href', d => {
        const svgString = generateStructureSVG(d);
        return svgToDataURL(svgString);
      })
      .attr('width', 60)
      .attr('height', 60)
      .attr('x', -30)
      .attr('y', -30)
      .style('cursor', 'pointer');

    // Add node labels
    node.append('text')
      .attr('class', 'node-label')
      .attr('dy', 45)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#1f2937')
      .text(d => d.name);

    // Add type badge
    node.append('text')
      .attr('class', 'node-type-badge')
      .attr('dy', 58)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('fill', '#6b7280')
      .text(d => d.type);

    // Add evidence indicator
    node.filter(d => d.ai_analysis && d.ai_analysis.evidence.length > 0)
      .append('circle')
      .attr('class', 'evidence-indicator')
      .attr('cx', 20)
      .attr('cy', -20)
      .attr('r', 8)
      .attr('fill', '#10b981')
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    node.filter(d => d.ai_analysis && d.ai_analysis.evidence.length > 0)
      .append('text')
      .attr('x', 20)
      .attr('y', -17)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('fill', 'white')
      .text(d => d.ai_analysis.evidence.length);

    // Node click handler
    node.on('click', async (event, d) => {
      event.stopPropagation();
      
      // Update selected node
      setSelectedNode(d);
      
      // Highlight connected nodes
      highlightConnections(d, nodes, links, node, link);
      
      // If node doesn't have AI analysis yet, request it
      if (!d.ai_analysis && onRequestAnalysis) {
        setIsLoading(true);
        try {
          const analysis = await onRequestAnalysis(d);
          if (analysis) {
            d.ai_analysis = analysis;
            setSelectedNode({...d, ai_analysis: analysis});
          }
        } catch (error) {
          console.error('Error fetching AI analysis:', error);
        } finally {
          setIsLoading(false);
        }
      }
      
      // Call user-provided callback
      if (onNodeClick) {
        onNodeClick(d);
      }
    });

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      linkLabel
        .attr('x', d => (d.source.x + d.target.x) / 2)
        .attr('y', d => (d.source.y + d.target.y) / 2);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Cleanup
    return () => {
      simulation.stop();
    };

  }, [lettaData, width, height, onNodeClick, onRequestAnalysis]);

  // Helper: Get connection color based on type
  const getConnectionColor = (type) => {
    const colors = {
      'binds_to': '#3b82f6',
      'phosphorylates': '#10b981',
      'inhibits': '#ef4444',
      'activates': '#f59e0b',
      'regulates': '#8b5cf6'
    };
    return colors[type] || '#6b7280';
  };

  // Helper: Highlight connected nodes
  const highlightConnections = (selectedNode, nodes, links, nodeSelection, linkSelection) => {
    const connectedNodeIds = new Set();
    links.forEach(link => {
      if (link.source.id === selectedNode.id) {
        connectedNodeIds.add(link.target.id);
      }
      if (link.target.id === selectedNode.id) {
        connectedNodeIds.add(link.source.id);
      }
    });

    // Fade unconnected nodes
    nodeSelection.style('opacity', d => {
      if (d.id === selectedNode.id) return 1;
      return connectedNodeIds.has(d.id) ? 1 : 0.3;
    });

    // Highlight connected links
    linkSelection
      .attr('stroke-opacity', d => {
        return (d.source.id === selectedNode.id || d.target.id === selectedNode.id) ? 0.8 : 0.2;
      })
      .attr('stroke-width', d => {
        return (d.source.id === selectedNode.id || d.target.id === selectedNode.id) 
          ? 2 + d.strength * 4 
          : 1 + d.strength * 3;
      });
  };

  // Drag behavior
  const drag = (simulation) => {
    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  };

  // Render waiting state
  if (!lettaData) {
    return (
      <div className="protein-viz-container">
        <div className="waiting-state">
          <div className="waiting-spinner"></div>
          <h3>Awaiting Letta Analysis</h3>
          <p>The visualization will appear once Letta processes your research data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="protein-viz-container">
      {/* Header with research context */}
      {lettaData.research_context && (
        <div className="research-context-header">
          <div className="context-item">
            <span className="context-icon">📊</span>
            <span>{lettaData.research_context.experiments_analyzed} Experiments Analyzed</span>
          </div>
          <div className="context-item">
            <span className="context-icon">🔬</span>
            <span>{lettaData.research_context.databases_searched.join(', ')}</span>
          </div>
          <div className="context-item">
            <span className="context-icon">📚</span>
            <span>{lettaData.research_context.papers_reviewed} Papers Reviewed</span>
          </div>
        </div>
      )}

      {/* Main visualization area */}
      <div className="viz-layout">
        <div className="viz-canvas">
          <svg ref={svgRef} width={width} height={height}></svg>
        </div>

        {/* Analysis panel */}
        {selectedNode && (
          <div className="analysis-panel">
            <div className="panel-header">
              <h3>{selectedNode.name}</h3>
              <span className="node-type-badge">{selectedNode.type}</span>
            </div>

            {isLoading ? (
              <div className="loading-analysis">
                <div className="loading-spinner"></div>
                <p>Analyzing connections and fetching evidence...</p>
              </div>
            ) : selectedNode.ai_analysis ? (
              <AnalysisContent node={selectedNode} />
            ) : (
              <div className="no-analysis">
                <p>Click to request detailed AI analysis from Letta...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Global insights footer */}
      {lettaData.global_insights && lettaData.global_insights.length > 0 && (
        <div className="global-insights">
          <h4>🎯 Key Insights from Analysis</h4>
          <ul>
            {lettaData.global_insights.map((insight, i) => (
              <li key={i}>{insight}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// Analysis panel content component
const AnalysisContent = ({ node }) => {
  const analysis = node.ai_analysis;

  return (
    <div className="analysis-content">
      {/* Summary */}
      <div className="analysis-section">
        <h4>📝 Summary</h4>
        <p>{analysis.summary}</p>
      </div>

      {/* Key Insights */}
      {analysis.key_insights && analysis.key_insights.length > 0 && (
        <div className="analysis-section">
          <h4>💡 Key Insights</h4>
          <ul className="insights-list">
            {analysis.key_insights.map((insight, i) => (
              <li key={i}>{insight}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Connections */}
      {analysis.connections && analysis.connections.length > 0 && (
        <div className="analysis-section">
          <h4>🔗 Connections</h4>
          <div className="connections-list">
            {analysis.connections.map((conn, i) => (
              <div key={i} className="connection-item">
                <div className="connection-header">
                  <span className="connection-target">{conn.target_name}</span>
                  <span className="connection-strength">
                    {Math.round(conn.strength * 100)}% strength
                  </span>
                </div>
                <p className="connection-description">{conn.description}</p>
                <span className="evidence-count">
                  {conn.evidence_count} sources
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cascade Effects / Ripple Effects */}
      {analysis.cascade_effects && analysis.cascade_effects.length > 0 && (
        <div className="analysis-section cascade-section">
          <h4>🌊 Cascade Effects</h4>
          {analysis.cascade_effects.map((cascade, i) => (
            <div key={i} className="cascade-item">
              <div className="cascade-pathway">
                {cascade.pathway.map((step, j) => (
                  <React.Fragment key={j}>
                    <span className="pathway-step">{step}</span>
                    {j < cascade.pathway.length - 1 && <span className="pathway-arrow">→</span>}
                  </React.Fragment>
                ))}
              </div>
              <p className="cascade-description">{cascade.impact_description}</p>
              <div className="cascade-confidence">
                <span>Confidence: {Math.round(cascade.confidence * 100)}%</span>
                {cascade.experimental_support && (
                  <span className="experimental-tag">Experimental Support</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Evidence Sources */}
      {analysis.evidence && analysis.evidence.length > 0 && (
        <div className="analysis-section">
          <h4>📚 Evidence Sources</h4>
          <div className="evidence-list">
            {analysis.evidence.map((source, i) => (
              <div key={i} className="evidence-item">
                <div className="evidence-header">
                  <span className={`evidence-type-badge ${source.type}`}>
                    {source.type}
                  </span>
                  <span className="evidence-relevance">
                    {Math.round(source.relevance_score * 100)}% relevant
                  </span>
                </div>
                <p className="evidence-title">{source.title}</p>
                {source.key_finding && (
                  <p className="evidence-finding">{source.key_finding}</p>
                )}
                {source.url && (
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="evidence-link">
                    View Source →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SAR Analysis */}
      {analysis.sar_analysis && (
        <div className="analysis-section">
          <h4>🧬 Structure-Activity Relationship</h4>
          <p>{analysis.sar_analysis}</p>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="analysis-section recommendations-section">
          <h4>🎯 Recommendations</h4>
          <ul className="recommendations-list">
            {analysis.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Patent Opportunities */}
      {analysis.patent_opportunities && analysis.patent_opportunities.length > 0 && (
        <div className="analysis-section patent-section">
          <h4>💼 Patent Opportunities</h4>
          <ul className="patent-list">
            {analysis.patent_opportunities.map((opp, i) => (
              <li key={i}>{opp}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProteinVizConverter;

