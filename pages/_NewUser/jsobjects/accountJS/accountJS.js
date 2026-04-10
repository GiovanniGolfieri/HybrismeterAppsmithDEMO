export default {
	fillGroups: async () => {
		const [response]= getUserGroups.data;
		return await response.dbgetusergroups["@@"].map(group => ({		
			value: group.ID,
			label: group.name
		}));
	},

	create: async () => {
		const p_body ={username: username.text,
									 password: cryptJS.createHash(password.text),
									 application: 1,
									 groups: groups.selectedOptionValues,
									 firstName: firstName.text,
									 lastName: lastName.text,
									 email: email.text,
									};
		const [response] =await accountCreate.run({p_body});
		const result =response.dbaccountcreate;

		if (result["##"] === 0) {
			const usrID =result["userID"];
			showAlert(`Creato account ${username.text} con ID=${usrID}`, "success");  // Shows the success message
			storeValue("user", usrID);      // Sets the store variable
			storeValue("token", cryptJS.createToken(usrID))      // Sets the store variable
				.then(() => navigateTo("_Dashboard"));                   // Immediately navigates to the page
		} else {
			errorMsg.setText(result["@@"]);             // Shows the error message
			showModal("errorModal");
		}
	}
}