import {Body,Controller,Post,UseGuards,BadRequestException} from '@nestjs/common';
import {JwtAuthGuard} from '../../auth/api/jwt-auth.guard';
import {validateRequest} from '@tula/simulation-engine';
import {verifyDroneStack} from './prism-runner';
import {runDroneProfile} from './profile-runner';
@Controller('drone-stack')
@UseGuards(JwtAuthGuard)
export class DroneStackController {
 @Post() async run(@Body() body:unknown){
  try{const r=validateRequest(body);return r.action==='verify'?await verifyDroneStack(r):await runDroneProfile(r);}
  catch(e){throw new BadRequestException(e instanceof Error?e.message:'Invalid DroneStack request');}
 }
}
