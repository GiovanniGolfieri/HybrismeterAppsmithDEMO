export default {
	detRow: {},
	isEditing: false,
	getTable: async () => await QgetBldDet.run(),  		//refresh table

	setEditing: () => {
		this.isEditing = true;
	},
	resetEditing: () => {
		this.isEditing = false;
	},


	//----------
	getDetRow: async () => {
		const result = await QgetBldDet.run();
		if (result.length > 0) {
			this.detRow = result[0]; // Save query row
		} else {
			this.detRow = null; // Save query row
		}
		this.isEditing = false;
		return this.detRow;
	},

	//----------
	setBuildingDet: async () => {
		try {
			let errors =false;
			let p_body = {
				bld_flags: (+ckDrain.isChecked <<0) | (+ckDepur.isChecked <<1) | (+ckAcq.isChecked <<2) | (+ckDrainChg.isChecked <<4) | (+ckDepurChg.isChecked <<5) | (+ckAcqChg.isChecked <<6),
				bld_diffsallocmodh2o: selModDiff.selectedOptionValue,
				bld_srvcAllocModH2O: selModSvc.selectedOptionValue,
				bld_otherAllocModH2O: selModOther.selectedOptionValue,
				bld_closingdate: dateClosing.selectedDate,
				bld_maxsilentdays: parseInt(inpAlarmDays.text || 0, 10),
				bld_reportNoteH2O: inpNote.text,
				rowid: selPeriod.selectedOptionValue 
			};

			//console.log("p_body=", p_body);
			const [response] = await QsetBldDet.run({p_body});
			//console.log("RESPONSE=", response);
			const result = response.dbsetbuildingdet;
			//console.log("RESULT=", result);
			if (result["##"] !== 0) {
				showAlert(`Errore: ${result["@@"]}`, "error");
				errors =true;
			}
			await this.getTable();  		//refresh table
			if (!errors) {
				showAlert("Dati salvati", "success");
				this.resetEditing;
			}	
		} catch (error) {
			// Gestione degli errori
			console.error("Errore durante il salvataggio dei dati:", error);
		}
	},

	newBuildingDet: async (pMode) => {
		try {
			// Creazione della variabile p_body
			let p_body = {
				mode: parseInt(pMode.text || 1, 10),
				rowid: selPeriod.selectedOptionValue
			};
			const [response] = await QnewBuildingDet.run({p_body});
			const result = Object.values(response)[0];
			if (result["##"] === 0) {
				showAlert("Dati salvati", "success");
				this.resetEditing;
				QgetBldDet.run();  		//refresh table
			} else {
				showAlert(`Errore: ${result["@@"]}`, "error");
			}			// Invoca la funzione dbSetBuildingDet
		} catch (error) {
			// Gestione degli errori
			console.error("Errore durante la creazione del nuovo periodo:", error);
		}
	}
}	
