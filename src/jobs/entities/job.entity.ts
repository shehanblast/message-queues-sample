import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  type: string; // e.g. "generate_report"

  @Column({ type: 'jsonb' })
  payload: Record<string, any>; // whatever data the worker needs

  @Column({ default: 'pending' })
  status: JobStatus;

  @Column({ default: 0 })
  attempts: number; // how many times we've tried

  @Column({ default: 3 })
  maxAttempts: number; // give up after this many failures

  @Column({ type: 'text', nullable: true })
  error: string | null; // last error message if failed

  @Column({ type: 'jsonb', nullable: true })
  result: Record<string, any> | null; // output when completed

  @Column({ type: 'timestamp', nullable: true })
  processedAt: Date | null; // when worker picked it up

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
