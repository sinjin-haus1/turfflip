import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TurfJob, TurfJobDocument } from './schemas/turf-job.schema';
import { CreateTurfJobInput } from './dto/create-turf-job.input';

@Injectable()
export class TurfJobsService {
  constructor(
    @InjectModel(TurfJob.name) private turfJobModel: Model<TurfJobDocument>,
  ) {}

  async create(input: CreateTurfJobInput, accountId: string): Promise<TurfJob> {
    const job = new this.turfJobModel({
      ...input,
      accountId: accountId,
    });
    return job.save();
  }

  async findAllByAccount(accountId: string): Promise<TurfJob[]> {
    return this.turfJobModel
      .find({ accountId: accountId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<TurfJob> {
    const result: any = await this.turfJobModel.findById(id).exec();
    return result;
  }
}
