import jwt from 'jsonwebtoken'

export const generateToken = (userId)=>{
    return jwt.sign(
        {userId},
        process.env.SECRET_KEY,
        {expiresIn:"1m"}
    )
}

export const generateRefreshToken = (userId)=>{
    return jwt.sign(
        {userId},
        process.env.SECRET_KEY,
        {expiresIn: '7d'}
    )
}