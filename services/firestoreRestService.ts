
import { parseDataFromFirestore, toFirestoreDocument } from '../utils/firestoreFormatter';

interface WrapperConfig {
  projectId: string;
  getToken: () => Promise<string | null>;
}

export class FirestoreRestService {
  private baseUrl: string;
  private projectId: string;
  private getToken: () => Promise<string | null>;

  constructor(config: WrapperConfig) {
    this.projectId = config.projectId;
    this.getToken = config.getToken;
    this.baseUrl = `https://firestore.googleapis.com/v1/projects/${this.projectId}/databases/(default)/documents`;
  }

  // --- INTERNAL HELPER: FETCH WITH AUTH & HEADERS ---
  private async request(endpoint: string, method: string, body?: any, retryCount = 0): Promise<any> {
    const token = await this.getToken();
    if (!token) {
        // Return a specific error object that can be caught and identified
        throw { status: 401, message: "Unauthorized: No Bearer Token available." };
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw { 
            status: response.status, 
            message: `Firestore API Error (${response.status})`, 
            details: errorData 
        };
      }

      return await response.json();
    } catch (error: any) {
      // Don't retry for Auth errors
      if (error.status === 401 || error.status === 403) {
          throw error;
      }

      // Retry Logic for Network Errors or 5xx Server Errors
      if (retryCount < 3) {
        console.warn(`Request failed, retrying (${retryCount + 1}/3)...`, error);
        await new Promise(res => setTimeout(res, 1000 * Math.pow(2, retryCount))); // Exponential Backoff
        return this.request(endpoint, method, body, retryCount + 1);
      }
      throw error;
    }
  }

  // --- PUBLIC API METHODS ---

  /**
   * Get a single document by ID
   */
  async getDocument(collection: string, docId: string): Promise<any> {
    try {
      const response = await this.request(`/${collection}/${docId}`, 'GET');
      return parseDataFromFirestore(response);
    } catch (error: any) {
      // 404 Not Found is expected
      if (error.status === 404) return null;
      // 401 Unauthorized - treat as null (offline/demo fallback)
      if (error.status === 401) {
          console.debug(`getDocument unauthorized for ${collection}/${docId} - skipping`);
          return null;
      }
      console.error("getDocument error:", error);
      return null;
    }
  }

  /**
   * Create a new document. 
   * If docId is provided, uses patch (upsert) behavior or explicit create.
   * Firestore REST separates Create (POST to collection) vs Set (PATCH/PUT to doc).
   */
  async createDocument(collection: string, docId: string | null, data: any): Promise<any> {
    const payload = toFirestoreDocument(data);
    
    if (docId) {
      // Create with specific ID (using PATCH with upsert behavior is safer/easier)
      return this.updateDocument(collection, docId, data); 
    } else {
      // Auto-ID
      const response = await this.request(`/${collection}`, 'POST', payload);
      return parseDataFromFirestore(response);
    }
  }

  /**
   * Update a document.
   * Uses PATCH which merges fields. To overwrite, we would need to manage mask.
   */
  async updateDocument(collection: string, docId: string, data: any): Promise<any> {
    const payload = toFirestoreDocument(data);
    
    // Constructing query params for merging all keys
    const fieldPaths = Object.keys(data).filter(k => k !== 'id').map(k => `updateMask.fieldPaths=${k}`).join('&');
    const query = fieldPaths ? `?${fieldPaths}` : '';

    const response = await this.request(`/${collection}/${docId}${query}`, 'PATCH', payload);
    return parseDataFromFirestore(response);
  }

  /**
   * Delete a document
   */
  async deleteDocument(collection: string, docId: string): Promise<boolean> {
    try {
      await this.request(`/${collection}/${docId}`, 'DELETE');
      return true;
    } catch (error) {
      console.error("deleteDocument error:", error);
      return false;
    }
  }

  /**
   * List documents in a collection
   */
  async listDocuments(collection: string, pageSize = 20, pageToken?: string): Promise<{ items: any[], nextPageToken?: string }> {
    try {
        const query = `?pageSize=${pageSize}${pageToken ? `&pageToken=${pageToken}` : ''}`;
        const response = await this.request(`/${collection}${query}`, 'GET');
        
        const items = (response.documents || []).map(parseDataFromFirestore);
        return { items, nextPageToken: response.nextPageToken };
    } catch (error) {
        console.error("listDocuments error:", error);
        return { items: [] };
    }
  }

  /**
   * List documents filtered by a specific field using runQuery (StructuredQuery)
   */
  async listDocumentsByField(collection: string, field: string, operator: 'EQUAL' | 'LESS_THAN' | 'GREATER_THAN' | 'ARRAY_CONTAINS', value: any): Promise<any[]> {
    try {
        const firestoreValue = toFirestoreDocument({ val: value }).fields.val;
        
        const payload = {
          structuredQuery: {
            from: [{ collectionId: collection }],
            where: {
              fieldFilter: {
                field: { fieldPath: field },
                op: operator,
                value: firestoreValue
              }
            }
          }
        };

        const response = await this.request(`:runQuery`, 'POST', payload);
        // runQuery returns a stream of results
        return response
          .map((res: any) => res.document ? parseDataFromFirestore(res.document) : null)
          .filter((item: any) => item !== null);
    } catch (error) {
        console.error("listDocumentsByField error:", error);
        return [];
    }
  }

  // --- SAFE / RETRY METHODS ---

  async safeWriteDocument(collection: string, docId: string, data: any): Promise<any> {
    try {
      return await this.updateDocument(collection, docId, data); // Reuses the internal retry logic
    } catch (error) {
      console.error("Safe Write Failed:", error);
      throw new Error("Failed to write document to cloud.");
    }
  }

  async safeUpdateDocument(collection: string, docId: string, data: any): Promise<any> {
    return this.safeWriteDocument(collection, docId, data);
  }
}
