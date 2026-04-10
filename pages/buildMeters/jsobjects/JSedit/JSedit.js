export default {
	//static properties
	editEnable: (appsmith.store.grants & 0x00020000) >0,
	insertEnable: (appsmith.store.grants & 0x00040000) >0,

	//----------
	getMeters: async () => {
		const p_body = JSON.stringify({
			ui_ID: appsmith.store.selectedUIID			
		});
		const [response] = await QgetMeters.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			storeValue("metersList",result["@@"],true);
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},

	//----------
	getUnits: async () => {
		const p_body = JSON.stringify({
			grants: appsmith.store.grants,
			bldMtrID: appsmith.store.selectedBldMeterID
		});
		const [response] = await QgetUnits.run({ p_body });
		const result = Object.values(response)[0];

		if (result["##"] === 0) {
			storeValue("unitList", result["@@"],true);
			storeValue("selectedUIID", (result["@@"]?.length > 0) ? result["@@"][0].ui_id : null);
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
		//		this.getMeters();
		//necessario return per poter usare getUnits.data altrimenti non vengono aggiornati i dati in caso di cambiamento
//		return appsmith.store.unitList;
	},


	//----------
	changeBld: async(rowID) => {
		await storeValue("selectedBldID", rowID);
		await QgetBldMeters.run();
		storeValue("bldMeterList", QgetBldMeters.data);
		await storeValue("selectedBldMeterID", (QgetBldMeters.data.length > 0) ? QgetBldMeters.data[0].bmtr_id : null);
		await this.getUnits();
		this.getMeters();
	},

	//----------
	changeBldMeter: async(rowID) => {
		await storeValue("selectedBldMeterID", rowID);
		await this.getUnits();
		this.getMeters();
	},

	//----------
	changeUI: async(rowID) => {
		await storeValue("selectedUIID", rowID);
		//		await QlistUIperiods.run();
		//		storeValue("UIPeriodList", QlistUIperiods.data);
		//		await storeValue("selectedUIPeriodID", (QlistUIperiods.data.length > 0) ? QlistUIperiods.data[0].rowid : null);
		this.getMeters();
	},

	/*
	//----------
	changeUIperiod: async(rowID) => {
		await storeValue("selectedUIPeriodID", rowID);
		JSeditDet.getDetRow();
	}
*/
}
