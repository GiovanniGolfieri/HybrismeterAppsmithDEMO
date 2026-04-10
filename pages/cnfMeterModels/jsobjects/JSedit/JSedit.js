export default {
	//static properties
	editEnable: (appsmith.store.grants & 0x400) >0,
	insertEnable: (appsmith.store.grants & 0x800) >0,
	primaryKey: "typ_id", 

	//dinamic properties
	selectedRow: undefined,
	clickedRow: undefined,
	resetClickedRow: () => {
		this.clickedRow = undefined;
	},

	isNewRow: false,
	setIsNewRow: () => {
		this.isNewRow = true;
	},
	resetIsNewRow: () => {
		this.isNewRow = false;
	},

	//----------
	addNewRow: async (widgetName) => {
		// Skip if already run
		if (this.isNewRow) return;

		this.setIsNewRow();
		// Get the current data from the table (using the table widget parameter)
		const currentData = widgetName.tableData;

		// Create a new row with default values
		const newRow = { dtp_id: 1 }; 
		// Add the new row to the first position
		widgetName.setData([newRow, ...currentData]);
	},

	/*
		const newRow = {};
		widgetName.tableHeaders.forEach(header => {
			newRow[header] = (header === "dtp_id") ? 1 : ""; 
		});
		// Add the new row to the first position
		const updatedData = [newRow, ...currentData];
		// Set the updated data back to the table
		widgetName.setData(updatedData);
	},
*/

	//----------
	deleteRow: async (rowData) => {
		if (rowData[this.primaryKey] != undefined) {
			try {
				// Costruisci il body della richiesta, usando la primaryKey dinamica
				const p_body = { [this.primaryKey]: rowData[this.primaryKey], DELETE: 1 };
				const [response] = await setTable.run({ p_body });
				const result = Object.values(response)[0];
				if (result["##"] === 0) {
					showAlert(`Riga eliminata con successo!`, "success");
					getTable.run();  		// Table refresh
				} else {
					// Mostra un messaggio di errore
					showAlert(`Errore: ${result["@@"]}`, "error");
				}
			} catch (error) {
				// Gestione degli errori
				showAlert(`Errore durante l'eliminazione della riga: ${error.message}`, "error");
			}
		} else {
			getTable.run();  		// Table refresh
		}
	},


	//----------
	setTable: async (widgetName) => {
		const updRows = widgetName.updatedRows;
		let p_body;

		try {
			for (const row of updRows) {
				if (row.allFields[this.primaryKey] == null) {
					p_body = {
						...row.allFields,
						typ_modeldescr: inTypDescr.text
					};
				} else {
					p_body = {
						[this.primaryKey]: row.allFields[this.primaryKey],
						...row.updatedFields,
						typ_modeldescr: inTypDescr.text
					};
				}
				console.log("P_BODY=",p_body)
				//			p_body =JSON.stringify(p_body);
				const [response] = await setTable.run({p_body});
				const result = Object.values(response)[0];
				if (result["##"] === 0) {
					showAlert("Dati salvati", "success");
					this.resetIsNewRow();
					getTable.run();  		//refresh table
				} else {
					showAlert(`Errore: ${result["@@"]}`, "error");
				}
			}
		} catch (error) {
			showAlert(`Errore durante il salvataggio: ${error.message}`, "error");
		}
	},

	//----------
	resetTable: async (widgetName) => {
		resetWidget(widgetName, true).then(() => {
			if (this.isNewRow) {
				getTable.run().then(() => {
					this.resetIsNewRow();
				});
			}
		});
	}

}

