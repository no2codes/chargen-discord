CREATE TABLE chargen_sets (
  command_id BIGINT PRIMARY KEY
    REFERENCES chargen_commands(id) ON DELETE CASCADE,

  gender TEXT,

  weapon_id INT,
  weaponoff_id INT,
  armor_id INT,
  helm_id INT,
  cape_id INT,
  pet_id INT,
  misc_id INT,
  hair_id INT,

  color_hair INT NOT NULL,
  color_skin INT NOT NULL,
  color_eye INT NOT NULL,
  color_trim INT NOT NULL,
  color_base INT NOT NULL,
  color_accessory INT NOT NULL
);

