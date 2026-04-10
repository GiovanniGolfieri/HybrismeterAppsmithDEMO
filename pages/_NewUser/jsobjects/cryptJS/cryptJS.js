export default {
	createHash: (password) => {
		return dcodeIO.bcrypt.hashSync(password,10);
	},
	verifyHash: (password, hash) => {
		return dcodeIO.bcrypt.compareSync(password,hash);
	},
	createToken: (username) => {
		return jsonwebtoken.sign({username}, 'secret', {expiresIn: 60*60});
	}
};