export default {
	//configurable settings
	primaryKey: "rowid", 


	getTable: async () => {
		const p_body = JSON.stringify({
			uiDet_rowID: appsmith.store.selectedUIPeriodID
		});
		const [response] = await QgetUIsubjects.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},
	qsetTable: async (pp) => QsetUIsubjects.run(pp),

	//static properties
	selectedRow: undefined,
	//dinamic properties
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

	isEdited: false,
	setIsEdited: () => {
		this.isEdited = true;
	},
	resetIsEdited: () => {
		this.isEdited = false;
	},

	modifHidFields: {},
	updHidField: (rowId, field, value) => {
		if (!rowId) rowId = "NEW";  // Standardize to use "NEW" for new rows
		if (!this.modifHidFields[rowId]) this.modifHidFields[rowId] = {};  //initialize new line if not present
		this.modifHidFields[rowId][field] = value;
	},
	resetHidFields: () => {
		this.modifHidFields = {};
	},

	//----------
	addNewRow: async (widgetName) => {
		// Skip if already run
		if (this.isNewRow) return;
		this.setIsNewRow();
		// Get the current data from the table (using the table widget parameter)
		const currentData = widgetName.tableData;
		// Create a new row with default values
		const newRow = {}; 
		// Add the new row to the first position
		await widgetName.setData([newRow, ...currentData]);
		await showModal(sbjSelectModal.name);
	},

	//----------
	deleteRow: async (rowData ) => {
		if (rowData[this.primaryKey] != undefined) {
			try {
				// Costruisci il body della richiesta, usando la primaryKey dinamica
				const p_body = { [this.primaryKey]: rowData[this.primaryKey], DELETE: 1 };
				const [response] = await this.qsetTable({ p_body });
				const result = Object.values(response)[0];
				if (result["##"] === 0) {
					await this.getTable();  		// Table refresh
					showAlert(`Riga eliminata con successo!`, "success");
				} else {
					// Mostra un messaggio di errore
					showAlert(`Errore: ${result["@@"]}`, "error");
				}
			} catch (error) {
				// Gestione degli errori
				showAlert(`Errore durante l'eliminazione della riga: ${error.message}`, "error");
			}
		} else {
			this.getTable();  		// Table refresh
		}
	},


	//----------
	setTable: async (widgetName) => {
		// Create a map to store all updates keyed by their row ID
		const updatesByRowId = new Map();
		const updatedRows = widgetName.updatedRows || [];

		// ** Pre-process all updates from the table widget using primary key or "NEW" for new rows **
		for (const row of updatedRows) {
			let rowId;
			if (row.index === 0 && (row[this.primaryKey] === undefined || row[this.primaryKey] === null)) {
				rowId = "NEW";
			} else {
				rowId = row[this.primaryKey] !== undefined ? row[this.primaryKey].toString() : 
				row.sbj_id !== undefined ? row.sbj_id.toString() : null;
			}

			// Skip rows without a proper identifier
			if (rowId === null) continue;

			// Initialize or update entry in the map
			if (!updatesByRowId.has(rowId)) {
				updatesByRowId.set(rowId, {
					updatedFields: { ...row.updatedFields }
				});
			} else {
				// Merge with existing visible field updates
				const existingUpdates = updatesByRowId.get(rowId);
				existingUpdates.updatedFields = { 
					...existingUpdates.updatedFields, 
					...row.updatedFields 
				};
			}
		}

		// ** Pre-process all updates from input widgets (table hidden fields) **
		for (const [rowId, fields] of Object.entries(this.modifHidFields)) {
			// Skip entries without fields to update
			if (!fields || Object.keys(fields).length === 0) continue;

			// Convert numeric keys to strings for consistent comparison
			const strRowId = rowId.toString();

			if (updatesByRowId.has(strRowId)) {
				// Merge hidden fields with existing updates
				const existingUpdates = updatesByRowId.get(strRowId);
				existingUpdates.updatedFields = { 
					...existingUpdates.updatedFields, 
					...fields 
				};
			} else {
				// Create new entry for hidden-only updates
				updatesByRowId.set(strRowId, {
					updatedFields: { ...fields }
				});
			}
		}

		// ** Actually process all updates **
		let errors = false;
		try {
			// Process each update once
			for (const [rowId, update] of updatesByRowId.entries()) {
				const isNew = rowId === "NEW";
				const updatedFields = update.updatedFields;

				// Prepare request body
				let p_body;
				if (rowId === "NEW") {
					p_body ={ sbj_type: 2,  // Custom for this table
									 ...updatedFields
									}
				} else {
					p_body ={ [this.primaryKey]: rowId,
									 ...updatedFields}
				}

				// Execute the update
				const [response] = await qsetTable({ p_body });
				const result = Object.values(response)[0];

				if (result["##"] !== 0) {
					showAlert(`Errore: ${result["@@"]}`, "error");
					errors = true;
				}
			}

			// Refresh and reset
			await this.getTable();
			if (!errors) {
				showAlert("Dati salvati", "success");
				this.resetIsNewRow();
				this.resetIsEdited();
				this.resetHidFields();
			}
		} catch (error) {
			showAlert(`Errore durante il salvataggio: ${error.message}`, "error");
		}
	},

	//----------
	resetTable: async (widgetName) => {
		this.resetIsEdited();
		this.resetHidFields();
		await resetWidget(widgetName, true);
		if (this.isNewRow) {
			await this.getTable();
			this.resetIsNewRow();
		}
	},

	//-----(CUSTOM)-----
	updateNewRow: async (pSbjID, pType) => {
		let p_body = {
			uiDet_rowID: appsmith.store.selectedUIPeriodID,
			sbj_ID: pSbjID,
			uisbj_type: pType
		};
		const [response] = await this.qsetTable({p_body});
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			await this.getTable();  		//refresh table
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
		return result;
	}

}