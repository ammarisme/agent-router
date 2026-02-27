const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Agent {
  id: string;
  name: string;
  description: string;
  source_type: string;
  endpoint: string;
  api_key: string;
  status: string;
  health: string;
  config_data: Record<string, unknown>;
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  store_type: string;
  url: string;
  token: string;
  status: string;
  config_data: Record<string, unknown>;
}

export interface Route {
  id: string;
  feature_id: string;
  agent_id: string;
  rules: {
    allowAll: boolean;
    allowed: string[];
    disallowed: string[];
  };
  conditional: boolean;
  status: string;
  conditions: Record<string, unknown>[];
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  config_data: Record<string, unknown>;
}

export interface AnalyticsOverview {
  total_agents: number;
  total_features: number;
  total_routes: number;
  total_roles: number;
  active_agents: number;
  active_routes: number;
}

interface PaginatedResponse<T> {
  total: number;
  page: number;
  size: number;
  pages: number;
}

interface AgentListResponse extends PaginatedResponse<Agent> {
  agents: Agent[];
}

interface FeatureListResponse extends PaginatedResponse<Feature> {
  features: Feature[];
}

interface RouteListResponse {
  routes: Route[];
  total: number;
}

interface RoleListResponse {
  roles: Role[];
  total: number;
}

interface ImportIAMRolesResponse {
  imported_roles: Role[];
  failed_roles: Record<string, unknown>[];
  total_imported: number;
  total_failed: number;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.detail || `Request failed with status ${response.status}`);
    }

    return response.json();
  }

  // Agents
  async getAgents(page: number = 1, size: number = 10): Promise<AgentListResponse> {
    return this.request<AgentListResponse>(`/v1/agents?page=${page}&size=${size}`);
  }

  async getAgent(id: string): Promise<Agent> {
    return this.request<Agent>(`/v1/agents/${id}`);
  }

  async createAgent(data: Omit<Agent, 'id' | 'status' | 'health'>): Promise<Agent> {
    return this.request<Agent>('/v1/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAgent(id: string, data: Partial<Agent>): Promise<Agent> {
    return this.request<Agent>(`/v1/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAgent(id: string): Promise<void> {
    await this.request<void>(`/v1/agents/${id}`, { method: 'DELETE' });
  }

  async discoverAgents(sourceType: string, endpoint?: string): Promise<Agent[]> {
    const body: Record<string, unknown> = { source_type: sourceType };
    if (endpoint) body.endpoint = endpoint;
    const response = await this.request<{ agents: Agent[] }>('/v1/agents/discover', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.agents;
  }

  async getAgentHealth(id: string): Promise<Record<string, unknown>> {
    return this.request(`/v1/agents/${id}/health`);
  }

  // Features
  async getFeatures(page: number = 1, size: number = 10): Promise<FeatureListResponse> {
    return this.request<FeatureListResponse>(`/v1/features?page=${page}&size=${size}`);
  }

  async getFeature(id: string): Promise<Feature> {
    return this.request<Feature>(`/v1/features/${id}`);
  }

  async createFeature(data: Omit<Feature, 'id' | 'status'>): Promise<Feature> {
    return this.request<Feature>('/v1/features', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateFeature(id: string, data: Partial<Feature>): Promise<Feature> {
    return this.request<Feature>(`/v1/features/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteFeature(id: string): Promise<void> {
    await this.request<void>(`/v1/features/${id}`, { method: 'DELETE' });
  }

  async discoverFeatures(storeType: string, url?: string): Promise<Feature[]> {
    const body: Record<string, unknown> = { store_type: storeType };
    if (url) body.url = url;
    const response = await this.request<{ features: Feature[] }>('/v1/features/discover', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.features;
  }

  // Routes
  async getRoutes(page: number = 1, size: number = 10): Promise<RouteListResponse> {
    return this.request<RouteListResponse>(`/v1/routes?page=${page}&size=${size}`);
  }

  async getRoute(id: string): Promise<Route> {
    return this.request<Route>(`/v1/routes/${id}`);
  }

  async createRoute(data: Omit<Route, 'id' | 'status'>): Promise<Route> {
    return this.request<Route>('/v1/routes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRoute(id: string, data: Partial<Route>): Promise<Route> {
    return this.request<Route>(`/v1/routes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRoute(id: string): Promise<void> {
    await this.request<void>(`/v1/routes/${id}`, { method: 'DELETE' });
  }

  // Roles
  async getRoles(page: number = 1, size: number = 10): Promise<RoleListResponse> {
    return this.request<RoleListResponse>(`/v1/roles?page=${page}&size=${size}`);
  }

  async getRole(id: string): Promise<Role> {
    return this.request<Role>(`/v1/roles/${id}`);
  }

  async createRole(data: Omit<Role, 'id'>): Promise<Role> {
    return this.request<Role>('/v1/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRole(id: string, data: Partial<Role>): Promise<Role> {
    return this.request<Role>(`/v1/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRole(id: string): Promise<void> {
    await this.request<void>(`/v1/roles/${id}`, { method: 'DELETE' });
  }

  async importIAMRoles(provider: string, credentials?: Record<string, unknown>): Promise<ImportIAMRolesResponse> {
    return this.request<ImportIAMRolesResponse>('/v1/roles/import-iam', {
      method: 'POST',
      body: JSON.stringify({ provider, credentials }),
    });
  }

  // Analytics
  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    return this.request<AnalyticsOverview>('/v1/analytics/overview');
  }

  async getRouteUsageStats(): Promise<Record<string, unknown>> {
    return this.request('/v1/analytics/routes/usage');
  }

  async getAgentHealthStats(): Promise<Record<string, unknown>> {
    return this.request('/v1/analytics/agents/health');
  }

  async getFeatureUsageStats(): Promise<Record<string, unknown>> {
    return this.request('/v1/analytics/features/usage');
  }

  // System
  async getSystemHealth(): Promise<Record<string, unknown>> {
    return this.request('/v1/system/health');
  }

  async getSystemConfig(): Promise<Record<string, unknown>> {
    return this.request('/v1/system/config');
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
