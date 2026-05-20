import dotenv from "dotenv";
import { MendixPlatformClient, setPlatformConfig } from "mendixplatformsdk";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Carregar .env do mesmo diretório do script
const result = dotenv.config({ path: `${__dirname}/.env` });

if (result.error) {
    console.warn("⚠️  Aviso: Arquivo .env não encontrado. Usando variáveis de sistema.");
}

const appId = process.env.MENDIX_APP_ID;
const branchName = process.env.MENDIX_BRANCH_NAME;
const moduleName = process.env.MODULE_NAME;
const token = process.env.MENDIX_TOKEN;

// Validar variáveis de ambiente
if (!token || token === "your_mendix_token_here") {
    console.error("❌ Erro: MENDIX_TOKEN não configurado!");
    console.error("   Configure o arquivo .env com seu token válido.");
    process.exit(1);
}

if (!appId || appId === "your_app_id_here") {
    console.error("❌ Erro: MENDIX_APP_ID não configurado!");
    console.error("   Configure o arquivo .env com o ID da sua aplicação.");
    process.exit(1);
}

// Configurar o token no SDK
setPlatformConfig({
    mendixToken: token
});

function getModuleSafe(element) {
    let current = element;

    while (current) {
        if (current.structureTypeName === "Projects$Module") {
            return current;
        }
        current = current.container;
    }

    return null;
}

function printTree(title, items) {
    console.log(`├─ ${title}`);

    items.forEach((item, index) => {
        const isLast = index === items.length - 1;
        const prefix = isLast ? "│  └─" : "│  ├─";
        console.log(`${prefix} ${item}`);
    });

    console.log("");
}

async function run() {
    const client = new MendixPlatformClient();
    const app = await client.getApp(appId);

    console.log("Criando working copy...");
    const workingCopy = await app.createTemporaryWorkingCopy(branchName);

    console.log("Carregando modelo...");
    const model = await workingCopy.openModel();

    console.log("\nZFC");

    // 🔹 Microflows
    const microflows = model.allMicroflows()
        .filter(mf => {
            const module = getModuleSafe(mf);
            return module && module.name === moduleName;
        })
        .map(mf => mf.name)
        .sort();

    // separando por prefixo (melhor ainda)
    const ACT = microflows.filter(n => n.startsWith("ACT_"));
    const SUB = microflows.filter(n => n.startsWith("SUB_"));
    const DS = microflows.filter(n => n.startsWith("DS_"));
    const OTH = microflows.filter(n =>
        !n.startsWith("ACT_") &&
        !n.startsWith("SUB_") &&
        !n.startsWith("DS_")
    );

    // 🔹 Pages
    const pages = model.allPages()
        .filter(p => {
            const module = getModuleSafe(p);
            return module && module.name === moduleName;
        })
        .map(p => p.name)
        .sort();

    // 🔹 Entities
    const entities = [];
    model.allDomainModels()
        .filter(dm => {
            const module = getModuleSafe(dm);
            return module && module.name === moduleName;
        })
        .forEach(dm => {
            dm.entities.forEach(e => entities.push(e.name));
        });

    entities.sort();

    // OUTPUT
    console.log("├─ _Microflows");
    printTree("ACT", ACT);
    printTree("SUB", SUB);
    printTree("DS", DS);
    printTree("Others", OTH);

    printTree("_Pages", pages);
    printTree("_Entities", entities);
}

run().catch(console.error);
