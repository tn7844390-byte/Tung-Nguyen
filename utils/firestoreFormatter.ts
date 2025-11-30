
/**
 * Utility to convert Standard JSON to Firestore REST API Format
 * and vice versa.
 */

// --- TYPES ---
type FirestoreValue = 
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string | number }
  | { doubleValue: number }
  | { timestampValue: string }
  | { stringValue: string }
  | { bytesValue: string }
  | { referenceValue: string }
  | { geoPointValue: { latitude: number; longitude: number } }
  | { arrayValue: { values: FirestoreValue[] } }
  | { mapValue: { fields: Record<string, FirestoreValue> } };

export interface FirestoreDocument {
  name?: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

// --- PARSER (Firestore -> JSON) ---

export const parseDataFromFirestore = (doc: FirestoreDocument | any): any => {
  if (!doc) return null;
  
  // Extract ID from the full resource name path if available
  let id = doc.name ? doc.name.split('/').pop() : undefined;
  
  // Parse fields
  const data = doc.fields ? parseFields(doc.fields) : {};
  
  return { id, ...data };
};

const parseFields = (fields: Record<string, FirestoreValue>): any => {
  const parsed: Record<string, any> = {};
  for (const key in fields) {
    parsed[key] = parseValue(fields[key]);
  }
  return parsed;
};

const parseValue = (val: FirestoreValue): any => {
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return parseInt(val.integerValue as string, 10);
  if ('doubleValue' in val) return val.doubleValue;
  if ('stringValue' in val) return val.stringValue;
  if ('timestampValue' in val) return val.timestampValue; // Keep as ISO string or convert to Date
  if ('mapValue' in val) return parseFields(val.mapValue.fields || {});
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map((v) => parseValue(v));
  }
  return null;
};

// --- FORMATTER (JSON -> Firestore) ---

export const toFirestoreDocument = (data: any): { fields: Record<string, FirestoreValue> } => {
  const fields: Record<string, FirestoreValue> = {};
  for (const key in data) {
    if (key === 'id') continue; // Skip ID, it goes in the URL
    const formatted = toFirestoreValue(data[key]);
    if (formatted) {
      fields[key] = formatted;
    }
  }
  return { fields };
};

const toFirestoreValue = (val: any): FirestoreValue | null => {
  if (val === null || val === undefined) return { nullValue: null };
  
  if (typeof val === 'boolean') return { booleanValue: val };
  
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: val.toString() };
    return { doubleValue: val };
  }
  
  if (typeof val === 'string') {
    // Basic check for ISO Date string, can be improved
    if (val.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
        return { timestampValue: val };
    }
    return { stringValue: val };
  }
  
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map(toFirestoreValue).filter((v): v is FirestoreValue => v !== null)
      }
    };
  }
  
  if (typeof val === 'object') {
    return {
      mapValue: {
        fields: toFirestoreDocument(val).fields
      }
    };
  }
  
  return null;
};
