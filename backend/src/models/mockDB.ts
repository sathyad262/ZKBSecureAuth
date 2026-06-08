export const usersDB: any[] = [];
export const loginHistoryDB: any[] = [];
export const auditLogDB: any[] = [];

// Mocking User model behavior
export const User = {
  findOne: async (query: any) => {
    return usersDB.find(u => {
      if (query.$or) {
        return query.$or.some((q: any) => {
          const key = Object.keys(q)[0];
          return u[key] === q[key];
        });
      }
      const key = Object.keys(query)[0];
      return u[key] === query[key];
    });
  },
  create: async (data: any) => {
    usersDB.push(data);
    return data;
  }
};

// Mocking LoginHistory
export const LoginHistory = {
  findOne: (query: any) => ({
    sort: async (sortParam?: any) => {
      const matches = loginHistoryDB.filter(l => l.uid === query.uid && l.status === query.status);
      return matches.length > 0 ? matches[matches.length - 1] : null;
    }
  }),
  countDocuments: async (query: any) => {
    const timeLimit = query.timestamp?.$gte?.getTime() || 0;
    return loginHistoryDB.filter(l => 
      l.uid === query.uid && 
      l.status === query.status && 
      new Date(l.timestamp).getTime() >= timeLimit
    ).length;
  },
  create: async (data: any) => {
    const entry = { ...data, timestamp: new Date() };
    loginHistoryDB.push(entry);
    return entry;
  }
};

// Mocking AuditLog
export const AuditLog = {
  create: async (data: any) => {
    const entry = { ...data, timestamp: new Date() };
    auditLogDB.push(entry);
    return entry;
  }
};
