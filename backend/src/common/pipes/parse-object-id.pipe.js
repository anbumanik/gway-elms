import { Injectable, BadRequestException } from '@nestjs/common';
import mongoose from 'mongoose';

// CUSTOME PIPE TO PARSE AND VALIDATE 

@Injectable()
export class ParseObjectIdPipe {
  transform(value) {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new BadRequestException('Invalid ID format');
    }

    return value;
  }
}
