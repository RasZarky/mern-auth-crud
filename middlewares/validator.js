const Joi = require('joi');

exports.signupSchema = Joi.object({
    email: Joi.string().email().min(6).max(60).required().email({ 
        tlds: { allows: ['com', 'net'] } 
    }).messages({
        'string.email': 'Email must be a valid email address with .com or .net domain'
    }),
    password: Joi.string().min(6).max(60).required().pattern(new RegExp('^[a-zA-Z0-9]{6,30}$')).messages({
        'string.pattern.base': 'Password must be alphanumeric and between 6-30 characters long'
    })  ,
});

exports.signinSchema = Joi.object({
    email: Joi.string().email().min(6).max(60).required().email({ 
        tlds: { allows: ['com', 'net'] } 
    }).messages({
        'string.email': 'Email must be a valid email address with .com or .net domain'
    }),
    password: Joi.string().min(6).max(60).required().pattern(new RegExp('^[a-zA-Z0-9]{6,30}$')).messages({
        'string.pattern.base': 'Password must be alphanumeric and between 6-30 characters long'
    })  ,
});

exports.acceptCodeSchema = Joi.object({
    email: Joi.string().email().min(6).max(60).required().email({ 
        tlds: { allows: ['com', 'net'] } 
    }).messages({
        'string.email': 'Email must be a valid email address with .com or .net domain'
    }),
    code: Joi.number().required().messages({
        'number.base': 'Code must be a number'
    }),
});

exports.changePasswordSchema = Joi.object({
    oldPassword: Joi.string().min(6).max(60).required().pattern(new RegExp('^[a-zA-Z0-9]{6,30}$')).messages({
        'string.pattern.base': 'Old password must be alphanumeric and between 6-30 characters long'
    }),     
    newPassword: Joi.string().min(6).max(60).required().pattern(new RegExp('^[a-zA-Z0-9]{6,30}$')).messages({
        'string.pattern.base': 'New password must be alphanumeric and between 6-30 characters long'
    })  ,
});

exports.acceptFPCodeSchema = Joi.object({
    email: Joi.string().email().min(6).max(60).required().email ({ 
        tlds: { allows: ['com', 'net'] }            
    }).messages({
        'string.email': 'Email must be a valid email address with .com or .net domain'
    }), 
    code: Joi.number().required().messages({
        'number.base': 'Code must be a number'
    }),
    newPassword: Joi.string().min(6).max(60).required().pattern(new RegExp('^[a-zA-Z0-9]{6,30}$')).messages({
        'string.pattern.base': 'New password must be alphanumeric and between 6-30 characters long'
    }),
});

exports.createPostSchema = Joi.object({
    title: Joi.string().min(3).max(100).required().messages({       
        'string.min': 'Title must be at least 3 characters long',
        'string.max': 'Title must be at most 100 characters long'
    }),
    description: Joi.string().min(10).max(1000).required().messages({
        'string.min': 'Description must be at least 10 characters long',
        'string.max': 'Description must be at most 1000 characters long'
    }),
    userId: Joi.string().required(),
});