export default {
	login: async () => {
		const p_body ={username: username.text,
									 application: 1
									};
		const [response] =await QaccountFind.run({p_body});
		const result =response.dbaccountfind;

		let iRes =result["##"];
		if (iRes === 0) {
			if (JScrypt.verifyHash(password.text, result["@@"].hash)) {
				const usrID =result["@@"].userID;
				const grants =result["@@"].grants;
				// stored values settings
				storeValue("user", usrID);      											
				storeValue("grants", grants);      	
				storeValue("firstName", result["@@"].firstName);
				storeValue("lastName", result["@@"].lastName);  
				storeValue("role", result["@@"].role);      		
				storeValue("roleIDs", result["@@"].roleIDs);      		
				storeValue("picture", result["@@"].picture);
				await storeValue("token", JScrypt.createToken(usrID)); 
				if (grants & 0x10000000)
					navigateTo("_Dashboard");
				else if (grants & 0x20001100)  {
					storeValue("selectedButton", "measMain");
					navigateTo("measMain");
				}	else {
					showAlert("Nessuna funzione disponibile per l'utente", "error");
				}
			} else {
				iRes = -3;
			}
		}

		if (iRes === -3)
			showAlert("Username o password errati", "error");
		else if (iRes !== 0)	
			showAlert(result["@@"], "error");
	}
}
