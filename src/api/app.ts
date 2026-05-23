import { Application, express, NextFunction, Request, Response, Server } from '../types';
import Config from '../config';
import { logRequestMiddleware } from '../log';
import { createRepositories } from '../repositories';
import * as services from '../services';
import * as lib from '../lib';
import * as httpServices from '../api';
import project from '../project';
import logRoutes from '../log/routerLogger';

const startNewApplication = (): Application => {
    const app = express();

    app.set('port', Config.port);

    app.use(express.json());
    app.use(express.urlencoded({ extended: false }));

    app.use((req: Request, res: Response, next: NextFunction) => {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET,PUT,PATCH,POST,DELETE,OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Accept, Content-Length, Content-Type, Authorization');
        next();
    });

    app.use(logRequestMiddleware());

    app.get('/', (req: Request, res: Response) => {
        return res.status(200).json({ message: `Welcome to ${project.name}` });
    });

    return app;
};

export const createNewServer = (): Server => {
    const app = startNewApplication();
    const repo = createRepositories();

    const server: Server = {
        app,
        userService: services.newUserService(repo.user, lib.passwordService),
        otpService: services.newOtpService(repo.otp),
        emailService: services.newEmailService(services.newEmailServiceStore()),
        adminService: services.newAdminService(repo.admin, lib.passwordService),
    };

    const router = express.Router();

    httpServices.userHttpService(server).registerUserRoutes(router);
    httpServices.adminHttpService(server).registerAdminRoutes(router);

    app.use('/api', router);
    logRoutes(app);

    return server;
};
