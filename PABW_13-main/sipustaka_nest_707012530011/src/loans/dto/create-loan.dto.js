import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';

const toInt = ({ value }) => (value === '' || value === undefined ? value : Number(value));

export class CreateLoanDto {
  @Transform(toInt)
  @IsInt({ message: 'Book id harus berupa angka' })
  @Min(1, { message: 'Book id wajib diisi' })
  book_id;

  @IsDateString({}, { message: 'Tanggal pinjam tidak valid' })
  @IsNotEmpty({ message: 'Tanggal pinjam wajib diisi' })
  tanggal_pinjam;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali tidak valid' })
  tanggal_kembali;

  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status tidak valid' })
  status;
}
