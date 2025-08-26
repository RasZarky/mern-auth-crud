const jwt = require('jsonwebtoken');

exports.identification = (req, res, next) => {

    let token;
    if(req.headers.client === 'not-browser'){
        token = req.headers.authorization;
    } else{
        token = req.cookies['Authorization'];
    }

    if (!token) {
        return res.status(403).json({ message: 'Authorization token missing' });
    }
    
    try {
        userToken = token.split(' ')[1];
        const decoded = jwt.verify(userToken, process.env.TOKEN_SECRET);
        if(!decoded){
            return res.status(401).json({ message: 'Email not verified' });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}