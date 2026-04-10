export default {
	createHash: (password='demo') => {
		return dcodeIO.bcrypt.hashSync(password,10);
	},
	verifyHash: (password, hash) => {
		return dcodeIO.bcrypt.compareSync(password,hash);
	},
	createToken: (username) => {
		return jsonwebtoken.sign({username}, 'secret', {expiresIn: 60*60});			// Create a JWT with 1 hour expiration
	},
	ckToken: () => {
		const token = appsmith.store.token;
		if (!token) {
			showAlert("Sessione non attiva: effettua il login");
			return false;
		}
		try {
			// Decode the token to get the expiration time
			const decoded = JSON.parse(atob(token.split('.')[1])); // Decode JWT payload
			const now = Math.floor(Date.now() / 1000); // Current time in seconds
			const timeLeft = decoded.exp - now;
			if (timeLeft < 10 * 60) { // If less than 10 minutes remaining regenerate the token
				const newToken = JScrypt.createToken(decoded.username);
				storeValue("token", newToken); // Update the token in the global store
				return true; // Token refreshed
			}
			return true; // Token is still valid
		} catch (err) {
			showAlert("Sessione scaduta: effettua nuovamente il login");
			return false;
		}
	}
};
