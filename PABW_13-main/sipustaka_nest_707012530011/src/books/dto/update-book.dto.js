import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const toInt = ({ value }) => (value === '' || value === undefined ? value : Number(value));
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(200, { message: 'Penulis maksimal 200 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(200, { message: 'Penerbit maksimal 200 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  @Min(1000, { message: 'Tahun terbit tidak valid' })
  @Max(2100, { message: 'Tahun terbit tidak valid' })
  tahun_terbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}
