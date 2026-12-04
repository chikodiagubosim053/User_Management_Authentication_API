const Joi = require('joi');

const registerValidation = (req, res, next) => {

    const schema = Joi.object({

        fullName: Joi.string()
            .min(3)
            .required()
            .messages({
                'string.empty': 'Full name is required',
                'string.min': 'Full name must be at least 3 characters'
            }),

        email: Joi.string()
            .email()
            .required()
            .messages({
                'string.empty': 'Email is required',
                'string.email': 'Please provide a valid email address'
            }),

        password: Joi.string()
            .min(8)
            .required()
            .messages({
                'string.empty': 'Password is required',
                'string.min': 'Password must be at least 8 characters'
            }),

        confirmPassword: Joi.string()
            .valid(Joi.ref('password'))
            .required()
            .messages({
                'any.only': 'Passwords do not match',
                'string.empty': 'Confirm password is required'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};


const verifyOTPValidation = (req, res, next) => {

    const schema = Joi.object({

        email: Joi.string()
            .email()
            .required(),

        emailVerificationCode: Joi.string()
            .length(6)
            .pattern(/^[0-9]+$/)
            .required()

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

const loginValidation = (req, res, next) => {

    const schema = Joi.object({

        email: Joi.string()
            .email()
            .required()
            .messages({
                'string.empty': 'Email is required',
                'string.email': 'Please provide a valid email'
            }),

        password: Joi.string()
            .required()
            .messages({
                'string.empty': 'Password is required'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();

};

const forgotPasswordValidation = (req, res, next) => {

    const schema = Joi.object({

        email: Joi.string()
            .email()
            .required()
            .messages({
                'string.empty': 'Email is required',
                'string.email': 'Please provide a valid email'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();

};

const resetPasswordValidation = (req, res, next) => {

    const schema = Joi.object({

        email: Joi.string()
            .email()
            .required(),

        passwordResetCode: Joi.string()
            .length(6)
            .pattern(/^[0-9]+$/)
            .required(),

        newPassword: Joi.string()
            .min(8)
            .required(),

        confirmPassword: Joi.string()
            .valid(Joi.ref('newPassword'))
            .required()
            .messages({
                'any.only': 'Passwords do not match'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();

};

const changePasswordValidation = (req, res, next) => {

    const schema = Joi.object({

        currentPassword: Joi.string()
            .required()
            .messages({
                'string.empty': 'Current password is required'
            }),

        newPassword: Joi.string()
            .min(8)
            .required()
            .messages({
                'string.empty': 'New password is required',
                'string.min': 'New password must be at least 8 characters'
            }),

        confirmPassword: Joi.string()
            .valid(Joi.ref('newPassword'))
            .required()
            .messages({
                'any.only': 'Passwords do not match'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();

};

const updateProfileValidation = (req, res, next) => {

    const schema = Joi.object({

        fullName: Joi.string()
            .min(3)
            .required()
            .messages({
                'string.empty': 'Full name is required',
                'string.min': 'Full name must be at least 3 characters'
            })

    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();

};


module.exports = {
    registerValidation,
    verifyOTPValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    changePasswordValidation,
    updateProfileValidation
};