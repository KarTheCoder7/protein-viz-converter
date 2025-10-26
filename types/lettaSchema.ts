/**
 * TypeScript Schema for Letta AI Output
 * This defines the exact structure of data that Letta must provide
 */

export interface MolecularProperties {
  sequence?: string;
  structure_type?: 'alpha_helix' | 'beta_sheet' | 'alpha_beta' | 'random_coil';
  smiles?: string;
  ring_count?: number;
  functional_groups?: string[];
  molecular_weight?: number;
  binding_sites?: string[];
}

export interface ConnectionInsight {
  target_id: string;
  target_name: string;
  interaction_type: string;
  strength: number; // 0-1
  description: string;
  evidence_count: number;
}

export interface CascadeEffect {
  pathway: string[];
  impact_description: string;
  confidence: number; // 0-1
  experimental_support?: string;
}

export interface EvidenceSource {
  type: 'paper' | 'database' | 'experiment' | 'patent';
  title: string;
  url?: string;
  relevance_score: number; // 0-1
  key_finding?: string;
}

export interface AIAnalysis {
  summary: string;
  key_insights: string[];
  connections: ConnectionInsight[];
  cascade_effects?: CascadeEffect[];
  evidence: EvidenceSource[];
  recommendations?: string[];
  patent_opportunities?: string[];
  sar_analysis?: string; // Structure-Activity Relationship
}

export interface ProteinNode {
  id: string;
  name: string;
  type: 'protein' | 'drug' | 'binding_partner' | 'pathway';
  molecular_properties: MolecularProperties;
  ai_analysis?: AIAnalysis; // May be loaded on-demand when clicked
  metadata?: {
    database_id?: string;
    organism?: string;
    function?: string;
    [key: string]: any;
  };
}

export interface ProteinConnection {
  source: string;
  target: string;
  type: 'binds_to' | 'phosphorylates' | 'inhibits' | 'activates' | 'regulates';
  strength: number; // 0-1
  evidence_count: number;
}

export interface LettaOutput {
  research_context: {
    notebook_summary: string;
    experiments_analyzed: number;
    databases_searched: string[];
    papers_reviewed: number;
    analysis_timestamp: string;
  };
  nodes: ProteinNode[];
  connections: ProteinConnection[];
  global_insights?: string[];
}

