module.exports = (roles = []) => {
    return (req, res, next) => {

        // Ensure user is authenticated
        if (!req.session || !req.session.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Normalize roles to array
        if (typeof roles === 'string') {
            roles = [roles];
        }

        // Check role
        if (!roles.includes(req.session.user.role)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Attach user for convenience
        req.user = req.session.user;
        next();
    };
};
