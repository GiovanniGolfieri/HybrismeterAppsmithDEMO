export default {
	//properties
	editEnable: (appsmith.store.grants & 0x1000) >0,
	selectedRow: 0,
	clickedRow: 0,

	isNewRow: false,
	setIsNewRow: () => {
		this.isNewRow = true;
	},
	resetIsNewRow: () => {
		this.isNewRow = false;
	},

	//----------
	addNewRow: (widgetName) => {
		// Skip if already run
		if (this.isNewRow) {
			return;
		}
		// Skip if there are edited rows 
		if (widgetName.updatedRows.length >0) {
			showAlert(`Salvare le modifiche in corso prima di creare una nuova riga`, "error");
			return;
		}

		this.isNewRow = true;
		// Get the current data from the table (using the table widget parameter)
		const currentData = widgetName.tableData;
		// Create a new row with default values
		const newRow = {};
		widgetName.tableHeaders.forEach(header => {
			newRow[header] = ""; // or any default value you prefer
		});
		// Add the new row to the first position
		const updatedData = [newRow, ...currentData];
		// Set the updated data back to the table
		widgetName.setData(updatedData);
	},

	//----------
	deleteRow: async (rowData) => {
		try {
			const p_body = { sbj_id: rowData.sbj_id, DELETE: 1 };
			const [response] = await setBuildingHead.run({p_body});
			const result = response.dbsetbuildingshead;

			if (result["##"] === 0) {
				showAlert(`Riga eliminata con successo!`, "success");
				selectBuildingsHead.run();  		//refresh table
			} else {
				// Mostra un messaggio di errore
				showAlert(`Errore: ${result["@@"]}`, "error");
			}
		} catch (error) {
			// Gestione degli errori
			showAlert(`Errore durante l'eliminazione della riga: ${error.message}`, "error");
		}
	},


	//----------
	setBuildingHead: async(widgetName) => {
		const updRows = widgetName.updatedRows;
		let p_body;

		try {
			for (const row of updRows) {
				if (row.allFields.sbj_id == null) {
					p_body = {
						sbj_type: 2,
						...row.updatedFields
					};
				} else {
					p_body = {
						sbj_id: row.allFields.sbj_id,
						...row.updatedFields
					};
				}

				//				p_body =JSON.stringify(p_body);
//console.log("p_body=", JSON.stringify(p_body));
				const [response] = await setBuildingHead.run({p_body});
//console.log("RESPONSE=", response);
				const result = response.dbsetbuildinghead;
//console.log("RESULT=", result);
				if (result["##"] === 0) {
					showAlert("Dati salvati", "success");
					this.resetIsNewRow;
					selectBuildingsHead.run();  		//refresh table
				} else {
					showAlert(`Errore: ${result["@@"]}`, "error");
				}
			}
		} catch (error) {
			showAlert(`Errore durante il salvataggio: ${error.message}`, "error");
		}
	},


	//----------
	setBuildingDet: async(widgetName) => {
		const updRows = widgetName.updatedRows;
		let p_body;

		try {
			for (const row of updRows) {
				if (row.allFields.sbj_id == null) {
					p_body = {
						sbj_type: 2,
						...row.updatedFields
					};
				} else {
					p_body = {
						sbj_id: row.allFields.sbj_id,
						...row.updatedFields
					};
				}

				//				p_body =JSON.stringify(p_body);
				console.log("p_body=", JSON.stringify(p_body));
				const [response] = await setBuildingHead.run({p_body});
				console.log("RESPONSE=", response);
				const result = response.dbsetbuildinghead;
				console.log("RESULT=", result);
				if (result["##"] === 0) {
					showAlert("Dati salvati", "success");
					this.resetIsNewRow;
					selectBuildingsHead.run();  		//refresh table
				} else {
					showAlert(`Errore: ${result["@@"]}`, "error");
				}
			}
		} catch (error) {
			showAlert(`Errore durante il salvataggio: ${error.message}`, "error");
		}
	}



}