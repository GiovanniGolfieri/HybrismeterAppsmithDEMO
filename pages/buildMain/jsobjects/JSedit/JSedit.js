export default {
	//static properties
	editEnable: (appsmith.store.grants & 0x00020000) >0,
	insertEnable: (appsmith.store.grants & 0x00040000) >0,

	//----------
	getBuildings: async () => {
		const p_body = JSON.stringify({
			grants: appsmith.store.grants
		});
		const [response] = await QgetBuildings.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			storeValue("buildingList",result["@@"],true);
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},


	//----------
	changeBld: async(rowID) => {
		storeValue("selectedBldID", rowID)
			.then(() => QgetBldMeters.run() 
						.then(() => {storeValue("bldMeterList", QgetBldMeters.data);
												 storeValue("selectedBldMeterID", (QgetBldMeters.data.length > 0) ? QgetBldMeters.data[0].bmtr_id : null);
												}
								 )
					 )
			.then(() => QlistBldDetPeriods.run()
						.then(() => {storeValue("bldPeriodList", QlistBldDetPeriods.data);
												 storeValue("selectedBldPeriodID", (QlistBldDetPeriods.data.length > 0) ? QlistBldDetPeriods.data[0].rowid : null)
													 .then (() => JSeditDet.getDetRow());
												}
								 )
					 )
	},

	//----------
	changeBldPeriod: async(rowID) => {
		storeValue("selectedBldPeriodID", rowID)
			.then (() => JSeditDet.getDetRow()) 
	},

	//----------
	changeTab: () => {
		if (Tabs1.selectedTab === "Dati stabili") {
			const rowIndex = table1.tableData.findIndex(row => row.sbj_id === appsmith.store.selectedBldID);
			if (rowIndex !== -1) {
				table1.setSelectedRowIndex(rowIndex)
			}
		}
	}
}