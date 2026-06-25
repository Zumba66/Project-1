 const joi= require('joi')
 const validateOrderItem=(data)=>{
	const schema=joi.object({

	order_id:joi.number()
		         .integer()
				 .required(),

	material_id:joi.number()
	               .integer()
				   .required(),

	quantity: joi.number()
	             .integer()
				 .min(1)
				 .required(),

	unity_price:joi.number()
	               .precision(2)
				   .positive()
				   .required()

	

	})
	return schema.validate(data)
 };
 module.exports={validateOrderItem}
