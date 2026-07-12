// Temporary Mock Database for Testing without MongoDB
const users = [];

class MockUser {
    constructor(data) {
        this.id = 'mock_' + Math.random().toString(36).substr(2, 9);
        this.googleId = data.googleId;
        this.name = data.name;
        this.email = data.email;
        this.role = 'pending'; // Default role
    }

    async save() {
        // Simmons saving to DB
        const existing = users.find(u => u.googleId === this.googleId);
        if (!existing) {
            users.push(this);
        }
        return this;
    }

    static async findOne(query) {
        // Simulate finding user by Google ID
        if (query.googleId) {
            return users.find(u => u.googleId === query.googleId) || null;
        }
        return null;
    }

    static async findById(id) {
        // Simulate finding user by ID
        return users.find(u => u.id === id) || null;
    }
}

export default MockUser;
