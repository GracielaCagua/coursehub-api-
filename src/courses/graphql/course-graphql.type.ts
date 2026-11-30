import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('Course')
export class CourseGraphqlType {
  @Field(() => Int)
  id: number;

  @Field()
  title: string;

  @Field()
  level: string;

  @Field()
  isPublished: boolean;
}
