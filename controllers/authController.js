import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getAuthData, getUserIdFromEmail, readAuthDatabase, saveAuthData } from '../zohoHanlder/utils.js';
import { jwtSecret, REDIRECT_URI } from '../constant.js';



export async function loginAuth(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Both Credentials are required' });
        }
        const getUser = await getAuthData(email);
        if (!getUser) {
            return res.status(401).json({ error: 'Invalid Credentials' });
        }
        const isPasswordValid = await bcrypt.compare(password, getUser.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid Credentials' });
        }

        let getUserAllData = await getUserIdFromEmail(email);


        const token = jwt.sign(
            { userId: getUserAllData.id, email: getUserAllData.primaryEmail, orgId: getUserAllData.orgId },
            jwtSecret,
            { expiresIn: '24h' }
        );

        res.setHeader('whatsappFairchanceTokenCRM', `${token}`);
        return res.status(200).json({
            message: 'Login successful',
            whatsappFairchanceTokenCRM: token
        });
    } catch (error) {
        return res.status(500).json({ error: 'Something went wrong.' });
    }
}

export async function registerAuth(req, res) {
    console.log("Register Route Hit !!!");

    try {
        console.log("Req body :: ", req.body);

        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Both Credentials are required' });
        }
        const getUser = await getAuthData(email);
        console.log("Get User Response: ", getUser);

        if (getUser) {
            return res.status(200).json({ message: 'User already exists' });
        }
        let obj = { email, password };
        console.log("Obj FOr Data Create: ", obj);

        const saveUser = await saveAuthData(obj);

        console.log("Saved User Response: ", saveUser);

        if (saveUser == false) {
            return res.status(500).json({ error: 'Failed to register user' });
        }



        // let getUserAllData = await getUserIdFromEmail(email);

        // Redirect to this url TODO: 
        /*
        https://accounts.zoho.com/oauth/v2/auth?scope=ZohoCRM.signals.ALL, ZohoCRM.settings.workflow_rules.ALL ,ZohoCRM.users.ALL,ZohoCRM.users.ALL,ZohoCRM.settings.ALL,ZohoCRM.modules.ALL,ZohoCRM.org.ALL,ZohoSearch.securesearch.READ,ZohoCRM.Files.CREATE,ZohoCRM.Files.READ&client_id=1000.11URC786A1IWFDYP8Q1NFOV8I8D8YZ&response_type=code&access_type=offline&redirect_uri=https://whatsapp.fairforse.com/testapi/zoho/handleAuth
        */

        let authUr = "https://accounts.zoho.com/oauth/v2/auth?scope=ZohoCRM.signals.ALL,ZohoCRM.settings.workflow_rules.ALL,ZohoCRM.users.ALL,ZohoCRM.users.ALL,ZohoCRM.settings.ALL,ZohoCRM.modules.ALL,ZohoCRM.org.ALL,ZohoSearch.securesearch.READ,ZohoCRM.Files.CREATE,ZohoCRM.Files.READ&client_id=1000.11URC786A1IWFDYP8Q1NFOV8I8D8YZ&response_type=code&access_type=offline&redirect_uri="+ REDIRECT_URI;

        console.log("Redirecting to ...  ", authUr);



        return res.redirect(authUr);

        // return res


    } catch (error) {
        return res.status(500).json({ error: 'Something went wrong.', success: false });
    }
}

export async function getAllAuthRecords(req, res){

    try {
        return res.json({ data: await readAuthDatabase() })
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error"});
    }
}