const joi=require('joi')
const userSchema=joi.object({
	name: joi.string()
	    .required()
		.pattern(/^[A-Z][a-z]+(\s[A-Z][a-z]+)*$/),
	
   email:joi.string()
         .pattern(/@gmail\.com$/)
		 .required(),

 contact:joi.string()
          .required()
		  .min(10)
		  .max(10),

 password:joi.string()
         .required()
		 .pattern(/^[A-Z]+[@#$][0-9]+$/)

})
 module.exports=userSchema;