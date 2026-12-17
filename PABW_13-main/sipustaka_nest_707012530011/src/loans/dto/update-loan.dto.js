import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDto {
  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali tidak valid' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status tidak valid' })
  status;
}
