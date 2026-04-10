export default {
	detRow: {},
	isEditing: false,
	btnsNewVisible:  JSedit.insertEnable && !this.isEditing && this.detRow?.dateend === null && table2.updatedRows.length ==0,
	getTable: async () => await QgetUIdet.run(),  		//refresh table

	setEditing: () => {
		this.isEditing = true;
	},
	resetEditing: () => {
		this.isEditing = false;
	},


	//----------
	getDetRow: async () => {
		const p_body = JSON.stringify({
			rowID: appsmith.store.selectedUIPeriodID
		});
		console.log("PBODY",p_body);		
		const [response] = await QgetUIdet.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			this.detRow = result["@@"][0];
			this.isEditing = false;
			return this.detRow;
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},


	//----------
	setDetRow: async () => {
		let errors =false;
		try {
			let p_body = {"rowid": selPeriod.selectedOptionValue,
										"ui_state": selModDiff.selectedOptionValue,
										"ui_useid": selModUse.selectedOptionValue,
										"ui_owneralias": inpOwner.text,
										"ui_tenantalias": inpTenant.text,
										"ui_inhabnum": inpInhabitants.text,
										"ui_thousgen": inpQmGen.text,
										"ui_thousacr": inpQmACR.text,
										"ui_thousacs": inpQmACS.text,
										"ui_thouspw": inpQmPW.text,
										"ui_svcwaterweight": inpWhWater.text,
										"ui_svcheatweight": inpWhHeat.text,
										"ui_totwatermeters": inpWhWater.text,
										"ui_totheatmeters": inpWhHeat.text
									 };
			const [response] = await QsetUIdet.run({p_body});
			const result = Object.values(response)[0];
			if (result["##"] !== 0) {
				showAlert(`Errore: ${result["@@"]}`, "error");
				errors =true;
			}
			await this.getTable();  		//refresh table
			if (!errors) {
				showAlert("Dati salvati", "success");
				this.resetEditing();
			}	
		} catch (error) {
			// Gestione degli errori
			console.error("Errore durante il salvataggio dei dati:", error);
		}
	},


	//----------
	newDetRow: async (pMode) => {
		try {
			// Creazione della variabile p_body
			let p_body = {
				mode: parseInt(pMode.text || 1, 10),
				rowid: selPeriod.selectedOptionValue
			};
			const [response] = await QnewUIet.run({p_body});
			const result = Object.values(response)[0];
			if (result["##"] === 0) {
				showAlert("Dati salvati", "success");
				this.resetEditing;
				QgetUIdet.run();  		//refresh table
			} else {
				showAlert(`Errore: ${result["@@"]}`, "error");
			}			// Invoca la funzione dbSetBuildingDet
		} catch (error) {
			// Gestione degli errori
			console.error("Errore durante la creazione del nuovo periodo:", error);
		}
	}
}	
