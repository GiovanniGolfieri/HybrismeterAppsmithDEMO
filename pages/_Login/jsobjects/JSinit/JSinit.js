export default {
	setEnv: () => {
		storeValue("user", undefined);      // Sets the store variable
		storeValue("firstName", undefined);      // Sets the store variable
		storeValue("lastName", undefined);      // Sets the store variable
		storeValue("role", undefined);      		
		storeValue("roleIDs", undefined);      		
		storeValue("grants", undefined);      	
		storeValue("picture", undefined);      		
		storeValue("token", undefined);      // Sets the store variable
		storeValue("selectedButton", undefined);      // Sets the store variable
		storeValue("selectedUIID", undefined);
		storeValue("selectedUIText", undefined);
		storeValue("selectedBldName", undefined);
		return 0;
	},

	checkRowCount: async () => {
		const response = await countUsers.run();
		const rowCount = response[0]?.count;
		if (rowCount === 0) {
			navigateTo('_NewUser');
		}
		return rowCount;
	}
}