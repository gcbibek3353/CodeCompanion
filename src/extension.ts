import * as vscode from 'vscode';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { ai } from './lib/googleai';

const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
if (workspaceRoot) {
    dotenv.config({ path: path.join(workspaceRoot, '.env') });
}

export function activate(context: vscode.ExtensionContext) {

	const fixCode = vscode.commands.registerCommand('code-helper.fixCode', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) return;

		const selection = editor.selection;
		const selectedText = editor.document.getText(selection);

		vscode.window.withProgress({
			location: vscode.ProgressLocation.Notification,
			title: 'Fixing code...',
			cancellable: false
		}, async () => {
			try {
				const fixedCode = await ai(
					`Fix this code:\n${selectedText}`,
					"Return only the corrected code. No explanation, no markdown, no extra text."
				);

				if (fixedCode) {
					editor.edit(editBuilder => {
						editBuilder.replace(selection, fixedCode);
					});
				}
			} catch (error) {
				vscode.window.showErrorMessage(`Error fixing code: ${error}`);
			}
		});
	});

	 const explainCode = vscode.commands.registerCommand('code-helper.explainCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);

        const panel = vscode.window.createWebviewPanel(
            'codeExplanation',
            'Code Explanation',
            vscode.ViewColumn.Beside,
            { enableScripts: true }
        );

        panel.webview.html = `<html><body>Loading explanation...</body></html>`;

        try {
            const explanation = await ai(
                `Explain this code clearly:\n${selectedText}`
            );

			const { marked } = await import('marked');
			panel.webview.html = `
				<html>
					<body style="font-family: sans-serif; padding: 1rem;">
						${marked.parse(explanation)}
					</body>
				</html>
			`;
        } catch (error) {
            panel.webview.html = `<html><body>Error: ${error}</body></html>`;
        }
    });

	const documentCode = vscode.commands.registerCommand('code-helper.documentCode', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) return;

		const selection = editor.selection;
		const selectedText = editor.document.getText(selection);
		const languageId = editor.document.languageId;

		vscode.window.withProgress({
			location: vscode.ProgressLocation.Notification,
			title: 'Generating comment...',
			cancellable: false
		}, async () => {
			try {
				const prompt = `Generate a meaningful comment for this ${languageId} code snippet. 
Use proper comment syntax for the language. Return only the comment, no extra explanation.\n
${selectedText}`;

				const commentText = await ai(prompt);

				if (commentText) {
					editor.edit(editBuilder => {
						editBuilder.insert(selection.start, commentText + '\n');
					});
				}

			} catch (error) {
				vscode.window.showErrorMessage(`Error generating comment: ${error}`);
			}
		});
	});

	context.subscriptions.push(fixCode, explainCode, documentCode);
}

// This method is called when your extension is deactivated
export function deactivate() { }
